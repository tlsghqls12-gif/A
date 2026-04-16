import { motion } from "motion/react";
import { Info, CheckCircle2, ShieldCheck, Award, TrendingUp, MapPin } from "lucide-react";
import { useState, useEffect } from "react";
import { doc, getDoc } from "firebase/firestore";
import { db } from "../firebase";

export default function About() {
  const [aboutImage, setAboutImage] = useState("https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=2564&auto=format&fit=crop");

  useEffect(() => {
    const fetchSettings = async () => {
      const settingsDoc = await getDoc(doc(db, "settings", "app"));
      if (settingsDoc.exists() && settingsDoc.data().aboutImageUrl) {
        setAboutImage(settingsDoc.data().aboutImageUrl);
      }
    };
    fetchSettings();
  }, []);

  const fadeIn = {
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.6 }
  };

  return (
    <main className="container max-w-[960px] mx-auto px-5 py-12 md:py-20">
      <motion.div {...fadeIn}>
        <div className="section-indicator">회사소개</div>
        <h1 className="text-3xl md:text-4xl font-extrabold text-[#0F172A] mb-8">
          골든스테이트를 찾아주신 여러분 반갑습니다.
        </h1>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 mb-16">
          <div className="space-y-6 text-[#475569] leading-relaxed">
            <p>
              골든스테이트(태리자원)는 경남 김해 지역을 중심으로 고철, 비철, 특수금속 등 각종 금속 자원을 전문적으로 매입하는 기업입니다.
            </p>
            <p>
              우리는 자원 순환의 가치를 소중히 여기며, 고객님께서 맡겨주시는 소중한 자원을 가장 정직한 방법으로 측정하고 투명한 시세를 반영하여 최고의 가치를 돌려드리고자 노력합니다.
            </p>
          </div>
          <div className="relative h-[240px] rounded-3xl overflow-hidden shadow-sm border border-slate-100">
            <img 
              src={aboutImage} 
              alt="골든스테이트 현장" 
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent flex items-end p-6">
              <p className="text-white font-bold">정직과 신뢰의 골든스테이트</p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-16">
          <div className="professional-card p-6 text-center">
            <ShieldCheck size={32} className="mx-auto mb-4 text-[#2563EB]" />
            <h4 className="font-bold mb-2">신뢰 경영</h4>
            <p className="text-xs text-slate-500">정직한 계량과 정가 매입을 원칙으로 합니다.</p>
          </div>
          <div className="professional-card p-6 text-center">
            <TrendingUp size={32} className="mx-auto mb-4 text-[#2563EB]" />
            <h4 className="font-bold mb-2">최고 단가</h4>
            <p className="text-xs text-slate-500">시장 시세를 즉각 반영하여 최고의 가치를 드립니다.</p>
          </div>
          <div className="professional-card p-6 text-center">
            <Info size={32} className="mx-auto mb-4 text-[#2563EB]" />
            <h4 className="font-bold mb-2">친절 상담</h4>
            <p className="text-xs text-slate-500">언제나 친절하고 신속하게 응대하겠습니다.</p>
          </div>
        </div>

        {/* Map Section */}
        <div className="mt-12">
          <h3 className="text-xl font-bold text-slate-800 mb-6 flex items-center gap-2">
            <MapPin size={24} className="text-[#2563EB]" /> 오시는 길
          </h3>
          <div className="professional-card h-[400px] bg-slate-100 flex items-center justify-center text-slate-400 overflow-hidden relative">
            <div className="text-center z-10">
              <MapPin size={48} className="mx-auto mb-4 opacity-20" />
              <p className="font-bold text-slate-600">지도 서비스 준비 중</p>
              <p className="text-sm">경남 김해시 전하로123번길 6-19</p>
            </div>
            {/* Decorative Map Background */}
            <div className="absolute inset-0 opacity-10 pointer-events-none">
              <img 
                src="https://picsum.photos/seed/map/1200/800?grayscale" 
                alt="map background" 
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
            </div>
          </div>
        </div>
      </motion.div>
    </main>
  );
}
