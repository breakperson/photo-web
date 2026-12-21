"use client";

import { useParams, useRouter } from "next/navigation";
import { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import Image from "next/image";
import Lightbox from "yet-another-react-lightbox";
import "yet-another-react-lightbox/styles.css";

/* ================= 类型 ================= */
interface Photo {
  name: string;
  fileName: string;
  src: string;
  isUploaded: boolean;
}

type Role = "guest" | "user" | "admin";

/* ================= 黑名单 ================= */
const BLACK_LIST = ["forest1", "forest2"];

/* ================= 登录弹窗 ================= */
function LoginModal({
  user,
  setUser,
  pass,
  setPass,
  login,
  error,
  setError,
  close,
}: any) {
  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white text-black p-6 rounded w-80">

        <h2 className="text-lg font-bold mb-4">登录</h2>

        <input
          className="w-full border p-2 mb-2"
          placeholder="账号"
          value={user}
          onChange={(e) => {
            setUser(e.target.value);
            setError("");
          }}
          onKeyDown={(e) => e.key === "Enter" && login()}
        />

        <input
          className="w-full border p-2 mb-2"
          placeholder="密码"
          type="password"
          value={pass}
          onChange={(e) => {
            setPass(e.target.value);
            setError("");
          }}
          onKeyDown={(e) => e.key === "Enter" && login()}
        />

        {error && (
          <p className="text-red-500 text-sm mb-2">{error}</p>
        )}

        <button
          onClick={login}
          className="w-full bg-blue-600 text-white py-2 rounded"
        >
          登录
        </button>

        <button
          onClick={close}
          className="w-full mt-2 text-gray-500 text-sm"
        >
          取消
        </button>
      </div>
    </div>
  );
}

/* ================= 主页面 ================= */
export default function GalleryPage() {
  const { category } = useParams<{ category: string }>();
  const router = useRouter();

  const fileRef = useRef<HTMLInputElement>(null);

  const [photos, setPhotos] = useState<Photo[]>([]);
  const [index, setIndex] = useState(-1);

  const [role, setRole] = useState<Role>("guest");

  const [showLogin, setShowLogin] = useState(false);
  const [user, setUser] = useState("");
  const [pass, setPass] = useState("");
  const [error, setError] = useState("");

  const [renameTarget, setRenameTarget] = useState<Photo | null>(null);
  const [renameValue, setRenameValue] = useState("");

  const [deleteTarget, setDeleteTarget] = useState<Photo | null>(null);

  /* ================= 登录 ================= */
  const login = () => {
    setError("");

    if (user === "admin" && pass === "zackyi") {
      setRole("admin");
      setShowLogin(false);
      return;
    }

    if (user === "user" && pass === "123") {
      setRole("user");
      setShowLogin(false);
      return;
    }

    setError("账号或密码错误");
  };

  /* ================= 过滤函数 ================= */
  const filterPhotos = (list: Photo[]) => {
    return (list || []).filter((p) => {
      const name = (p?.fileName || "").toLowerCase();
      const src = p?.src || "";

      if (!name || !src) return false;

      if (BLACK_LIST.includes(name)) return false;
      if (BLACK_LIST.some(b => name.includes(b))) return false;

      return true;
    });
  };

  /* ================= 加载 ================= */
  useEffect(() => {
    const load = async () => {
      const res = await fetch(`/api/photos?category=${category}`);
      const data = await res.json();

      setPhotos(filterPhotos(data.photos));
    };

    if (category) load();
  }, [category]);

  /* ================= 下载 ================= */
  const download = async (p: Photo) => {
    const res = await fetch(p.src);
    const blob = await res.blob();

    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");

    a.href = url;
    a.download = p.name;
    a.click();

    URL.revokeObjectURL(url);
  };

  /* ================= 上传 ================= */
  const upload = async (file: File) => {
    const form = new FormData();
    form.append("file", file);
    form.append("category", category);
    form.append("photoName", file.name.replace(/\.[^.]+$/, ""));

    const res = await fetch("/api/upload", {
      method: "POST",
      body: form,
    });

    const data = await res.json();

    const newPhoto: Photo = {
      name: file.name.replace(/\.[^.]+$/, ""),
      fileName: data.url.split("/").pop(),
      src: data.url,
      isUploaded: true,
    };

    setPhotos((prev) => filterPhotos([...prev, newPhoto]));
  };

  /* ================= 重命名 ================= */
  const rename = async () => {
    if (!renameTarget) return;

    const res = await fetch("/api/rename", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        category,
        fileName: renameTarget.fileName,
        newName: renameValue,
      }),
    });

    const data = await res.json();

    setPhotos((p) =>
      filterPhotos(
        p.map((x) =>
          x.fileName === renameTarget.fileName
            ? { ...x, name: data.name, src: data.url }
            : x
        )
      )
    );

    setRenameTarget(null);
  };

  /* ================= 删除 ================= */
  const remove = async () => {
    if (!deleteTarget) return;

    await fetch("/api/delete", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        category,
        fileName: deleteTarget.fileName,
      }),
    });

    setPhotos((p) =>
      filterPhotos(p.filter((x) => x.fileName !== deleteTarget.fileName))
    );

    setDeleteTarget(null);
  };

  return (
    <div className="bg-black text-white min-h-screen min-w-[1024px]">

      {/* 返回 */}
      <motion.button
        whileHover={{ scale: 1.08 }}
        whileTap={{ scale: 0.92 }}
        onClick={() => router.back()}
        className="fixed top-6 left-6 z-50 px-5 py-2 rounded-full bg-white/10 backdrop-blur-md border border-white/20"
      >
        ← 返回
      </motion.button>

      {/* 右上区域 */}
      <div className="fixed top-6 right-6 flex gap-3 z-50">

        {role === "guest" ? (
          <div className="flex flex-col items-end gap-2">

            {/* ⭐ 提示文字 */}
            <div className="text-[11px] text-gray-300 bg-black/40 px-3 py-1 rounded backdrop-blur-md border border-white/10 text-right">
              需要下载原图 / 联系作者获取账号<br />
              邮箱：zyi07686@gmail.com
            </div>

            {/* 登录按钮 */}
            <motion.button
              whileHover={{ scale: 1.08 }}
              whileTap={{ scale: 0.92 }}
              onClick={() => setShowLogin(true)}
              className="px-5 py-2 rounded-full bg-gradient-to-r from-blue-500 to-cyan-500"
            >
              登录
            </motion.button>

          </div>
        ) : (
          <>
            {role === "admin" && (
              <motion.button
                whileHover={{ scale: 1.08 }}
                whileTap={{ scale: 0.92 }}
                onClick={() => fileRef.current?.click()}
                className="px-5 py-2 rounded-full bg-gradient-to-r from-purple-500 to-pink-500"
              >
                上传
              </motion.button>
            )}

            <motion.button
              whileHover={{ scale: 1.08 }}
              whileTap={{ scale: 0.92 }}
              onClick={() => setRole("guest")}
              className="px-5 py-2 rounded-full bg-white/10 backdrop-blur-md border border-white/20"
            >
              退出
            </motion.button>
          </>
        )}
      </div>

      {/* login */}
      {showLogin && (
        <LoginModal
          user={user}
          setUser={setUser}
          pass={pass}
          setPass={setPass}
          login={login}
          error={error}
          setError={setError}
          close={() => setShowLogin(false)}
        />
      )}

      {/* upload */}
      <input
        ref={fileRef}
        type="file"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) upload(file);
        }}
      />

      {/* 图片 */}
      <div className="p-10 columns-3 gap-4 space-y-4">

        {filterPhotos(photos).map((p, i) => (
          <div key={i} className="relative group break-inside-avoid">

            <Image
              src={p.src}
              alt={p.name}
              width={640}
              height={480}
              quality={35}
              sizes="(max-width: 1024px) 33vw, 640px"
              loading="lazy"
              className="w-full h-auto rounded cursor-pointer"
              onClick={() => setIndex(i)}
            />

            <div className="absolute bottom-2 left-2 text-xs bg-black/60 px-2 py-1 rounded">
              {p.name}
            </div>

            <div className="absolute bottom-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition">

              {(role === "user" || role === "admin") && (
                <button
                  onClick={() => download(p)}
                  className="bg-green-600 text-[10px] px-2 py-1 rounded"
                >
                  下载
                </button>
              )}

              {role === "admin" && (
                <>
                  <button
                    onClick={() => {
                      setRenameTarget(p);
                      setRenameValue(p.name);
                    }}
                    className="bg-yellow-600 text-[10px] px-2 py-1 rounded"
                  >
                    改名
                  </button>

                  <button
                    onClick={() => setDeleteTarget(p)}
                    className="bg-red-600 text-[10px] px-2 py-1 rounded"
                  >
                    删除
                  </button>
                </>
              )}

            </div>
          </div>
        ))}
      </div>

      <Lightbox
        open={index >= 0}
        index={index}
        close={() => setIndex(-1)}
        slides={filterPhotos(photos).map((p) => ({ src: p.src }))}
      />

      {/* rename */}
      {renameTarget && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50">
          <div className="bg-white text-black p-4 w-80 rounded">

            <input
              value={renameValue}
              onChange={(e) => setRenameValue(e.target.value)}
              className="border p-2 w-full"
            />

            <div className="flex gap-2 mt-2">
              <button
                onClick={() => setRenameTarget(null)}
                className="flex-1 bg-gray-400 text-white py-2 rounded"
              >
                取消
              </button>

              <button
                onClick={rename}
                className="flex-1 bg-blue-600 text-white py-2 rounded"
              >
                确认
              </button>
            </div>
          </div>
        </div>
      )}

      {/* delete */}
      {deleteTarget && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50">
          <div className="bg-white text-black p-4 w-80 rounded">

            <p className="mb-2">确认删除？</p>

            <div className="flex gap-2">
              <button
                onClick={() => setDeleteTarget(null)}
                className="flex-1 bg-gray-400 text-white py-2 rounded"
              >
                取消
              </button>

              <button
                onClick={remove}
                className="flex-1 bg-red-600 text-white py-2 rounded"
              >
                删除
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}