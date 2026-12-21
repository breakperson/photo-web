"use client";

import Link from "next/link";
import { motion, useMotionValue, useSpring } from "framer-motion";
import { useEffect, useState } from "react";

import {
  ComposableMap,
  Geographies,
  Geography,
  ZoomableGroup,
} from "react-simple-maps";

import { geoCentroid } from "d3-geo";

export default function Home() {
  const categories = [
    { name: "Ocean", cn: "海洋", path: "ocean", cover: "/photos/sea.jpg" },
    { name: "Forest", cn: "森林", path: "forest", cover: "/photos/forest.jpg" },
    { name: "Mountain", cn: "山脉", path: "mountain", cover: "/photos/mountain.jpg" },
    { name: "Galaxy", cn: "星空", path: "galaxy", cover: "/photos/galaxy.jpg" },
    { name: "City", cn: "城市", path: "city", cover: "/photos/city.jpg" },
    { name: "Sunset", cn: "日落", path: "sunset", cover: "/photos/sunset.jpg" },
  ];

  // ================= 原始动画（完全保留） =================
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const smoothX = useSpring(mouseX, { stiffness: 60, damping: 25 });
  const smoothY = useSpring(mouseY, { stiffness: 60, damping: 25 });

  // ================= MAP 状态 =================
  const geoUrl =
    "https://cdn.jsdelivr.net/npm/world-atlas@2/countries-50m.json";

  const [position, setPosition] = useState({
    coordinates: [0, 20],
    zoom: 1,
  });

  const [selected, setSelected] = useState<string[]>([]);
  const [activeCountry, setActiveCountry] = useState<string | null>(null);

  // ================= 登录（只控制地图） =================
  const [showLogin, setShowLogin] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  useEffect(() => {
    document.documentElement.style.backgroundColor = "#fff";
    document.body.style.backgroundColor = "#fff";

    const loadSelectedCountries = async () => {
      const response = await fetch("/api/map", { cache: "no-store" });
      if (!response.ok) throw new Error("Failed to load selected countries");

      const data: { selected: string[] } = await response.json();
      if (data.selected.length > 0) {
        setSelected(data.selected);
        return;
      }

      const legacySaved = localStorage.getItem("selectedCountries");
      if (legacySaved) {
        const legacySelected: unknown = JSON.parse(legacySaved);
        if (
          Array.isArray(legacySelected) &&
          legacySelected.every((country) => typeof country === "string")
        ) {
          setSelected(legacySelected);
          await fetch("/api/map", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ selected: legacySelected }),
          });
          localStorage.removeItem("selectedCountries");
        }
      }
    };

    loadSelectedCountries().catch((error) => {
      console.error("Failed to load selected countries:", error);
    });
  }, []);

  const login = () => {
    if (username === "admin" && password === "zackyi") {
      setIsAdmin(true);
      setShowLogin(false);
    } else {
      alert("账号或密码错误");
    }
  };

  const handleMoveEnd = (pos: any) => {
    if (!pos) return;
    setPosition({
      coordinates: pos.coordinates ?? [0, 20],
      zoom: pos.zoom ?? 1,
    });
  };

  const handleSave = async () => {
    try {
      const response = await fetch("/api/map", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ selected }),
      });

      if (!response.ok) {
        throw new Error("Failed to save selected countries");
      }

      alert("已保存 ✔");
    } catch (error) {
      console.error("Failed to save selected countries:", error);
      alert("保存失败，请稍后重试");
    }
  };

  const handleClear = async () => {
    try {
      const response = await fetch("/api/map", { method: "DELETE" });
      if (!response.ok) {
        throw new Error("Failed to clear selected countries");
      }

      setSelected([]);
      setActiveCountry(null);
    } catch (error) {
      console.error("Failed to clear selected countries:", error);
      alert("清除失败，请稍后重试");
    }
  };

  return (
    <div
      className="bg-white min-h-screen min-w-[1024px] overflow-x-hidden"
      onMouseMove={(e) => {
        const x = (e.clientX / window.innerWidth - 0.5) * 10;
        const y = (e.clientY / window.innerHeight - 0.5) * 10;

        mouseX.set(x);
        mouseY.set(y);
      }}
    >
      {/* ================= HERO（完全保持你原版） ================= */}
      <section className="h-screen flex flex-col items-center justify-center relative overflow-hidden">

        <div className="absolute inset-0">
          <video
            className="w-full h-full object-cover scale-105"
            autoPlay
            muted
            loop
            playsInline
            preload="metadata"
          >
            <source src="/photos/back.mp4" type="video/mp4" />
          </video>

          <div className="absolute inset-0 bg-gradient-to-b from-black/25 via-black/10 to-black/40" />
          <div className="absolute inset-0 shadow-[inset_0_0_180px_rgba(0,0,0,0.45)]" />
        </div>

        <motion.h1
          style={{ x: smoothX, y: smoothY }}
          className="text-5xl font-light tracking-[0.25em] text-white z-20"
        >
          Zackyi
        </motion.h1>

        <div className="mt-6 text-center z-20">
          <p className="text-gray-200 text-base tracking-wide">
            Travel · Landscape · Photography
          </p>
          <p className="text-gray-400 text-sm mt-2 tracking-widest">
            旅行 · 风光 · 摄影
          </p>
        </div>
      </section>

      {/* ================= CATEGORY（完全保持你原版） ================= */}
      <section className="relative py-32 bg-white">
        <div className="text-center mb-20">
          <h2 className="text-6xl font-light tracking-tight text-black">
            Explore Categories
          </h2>
          <p className="text-base text-gray-600 mt-2 tracking-wide">
            探索世界的不同瞬间
          </p>
        </div>

        <div className="grid grid-cols-3 gap-8 px-10">
          {categories.map((c, i) => (
            <Link key={c.path} href={`/gallery/${c.path}`}>
              <motion.div
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: i * 0.05 }}
                whileHover={{ scale: 1.02 }}
                className="relative h-80 rounded-3xl cursor-pointer group overflow-hidden"
              >
                <img
                  src={`${c.cover}?w=1200&q=80`}
                  className="w-full h-full object-cover group-hover:scale-110 transition duration-700"
                />

                <div className="absolute inset-0 bg-black/15 group-hover:bg-black/5 transition" />

                <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                  <h2 className="text-white text-4xl font-light">
                    {c.name}
                  </h2>
                  <p className="text-gray-200 text-sm mt-2 tracking-[0.25em]">
                    {c.cn}
                  </p>
                </div>
              </motion.div>
            </Link>
          ))}
        </div>
      </section>

      {/* ================= SOCIAL（完全保持） ================= */}
      <section className="py-16 bg-white">
        <div className="flex flex-col items-center justify-center gap-8">
          <h3 className="text-2xl font-light text-black">Follow Me</h3>

          <div className="flex gap-8">
            <motion.a
              href="https://space.bilibili.com/621769382"
              target="_blank"
              whileHover={{ scale: 1.1 }}
            >
              <img src="/photos/bilibili.png" className="w-12 h-12" />
            </motion.a>

            <motion.a
              href="https://www.douyin.com/"
              target="_blank"
              whileHover={{ scale: 1.1 }}
            >
              <img src="/photos/douyin.png" className="w-12 h-12" />
            </motion.a>
          </div>
        </div>
      </section>

      {/* ================= 🌍 MAP（新增，不影响上面） ================= */}
      <section className="py-24 bg-gray-900 text-white flex flex-col items-center relative">

        <h2 className="text-4xl font-light mb-6">我的旅行地图</h2>

        {!isAdmin && (
          <button
            onClick={() => setShowLogin(true)}
            className="absolute top-6 right-6 px-3 py-1 text-xs bg-blue-500 rounded-md"
          >
            登录
          </button>
        )}

        {/* 登录弹窗 */}
        {showLogin && !isAdmin && (
          <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50">
            <div className="bg-white text-black p-6 rounded-lg w-80">
              <input
                placeholder="账号"
                className="w-full border p-2 mb-2"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
              />

              <input
                type="password"
                placeholder="密码"
                className="w-full border p-2 mb-4"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />

              <div className="flex justify-end gap-2">
                <button onClick={() => setShowLogin(false)}>取消</button>
                <button onClick={login} className="bg-blue-500 text-white px-3 py-1 rounded">
                  登录
                </button>
              </div>
            </div>
          </div>
        )}

        {/* 地图 */}
        <div className="w-[70%] max-w-5xl bg-gray-800 rounded-2xl p-4">
          <ComposableMap projectionConfig={{ scale: 170 }}>
            <ZoomableGroup
              center={position.coordinates}
              zoom={position.zoom}
              minZoom={0.5}
              maxZoom={10}
              onMoveEnd={handleMoveEnd}
            >
              <Geographies geography={geoUrl}>
                {({ geographies }) => (
                  <>
                    {geographies.map((geo) => {
                      const name = geo.properties.name;
                      const isSelected = selected.includes(name);

                      return (
                        <Geography
                          key={geo.rsmKey}
                          geography={geo}
                          onClick={() => {
                            if (!isAdmin) return;

                            setActiveCountry(name);

                            setSelected((prev) =>
                              prev.includes(name)
                                ? prev.filter((c) => c !== name)
                                : [...prev, name]
                            );
                          }}
                          style={{
                            default: {
                              fill: isSelected ? "#38bdf8" : "#374151",
                              stroke: "#111827",
                            },
                            hover: {
                              fill: isAdmin ? "#60a5fa" : "#374151",
                              cursor: isAdmin ? "pointer" : "not-allowed",
                            },
                          }}
                        />
                      );
                    })}
                  </>
                )}
              </Geographies>
            </ZoomableGroup>
          </ComposableMap>
        </div>

        {/* 按钮 */}
        {isAdmin && (
          <div className="mt-6 flex gap-3">
            <button onClick={handleSave} className="px-3 py-1 text-xs bg-blue-500 rounded-md">
              保存
            </button>

            <button onClick={handleClear} className="px-3 py-1 text-xs bg-red-500 rounded-md">
              清空
            </button>

            {activeCountry && (
              <button
                onClick={() => {
                  setSelected((prev) => prev.filter((c) => c !== activeCountry));
                  setActiveCountry(null);
                }}
                className="px-3 py-1 text-xs bg-yellow-500 text-black rounded-md"
              >
                清除：{activeCountry}
              </button>
            )}
          </div>
        )}
      </section>

      {/* ================= FOOTER ================= */}
      <footer className="py-20 text-center text-gray-500 text-sm bg-white">
        © 2026 Zackyi Photography
      </footer>
    </div>
  );
}