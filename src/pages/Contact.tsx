import { motion } from "motion/react";
import { MapPin, Phone, Clock, MessageSquare, CheckCircle2 } from "lucide-react";
import React, { useState } from "react";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { db, handleFirestoreError, OperationType } from "../firebase";
import { PHONE_NUMBER } from "../components/Navbar";

export default function Contact() {
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    itemName: "",
    weight: "",
    email: "",
    content: "",
    agree: false
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.agree) {
      alert("개인정보제공 동의가 필요합니다.");
      return;
    }
    setIsSubmitting(true);
    try {
      await addDoc(collection(db, "inquiries"), {
        ...formData,
        status: "new",
        createdAt: serverTimestamp()
      });
      setIsSuccess(true);
      setFormData({
        name: "",
        phone: "",
        itemName: "",
        weight: "",
        email: "",
        content: "",
        agree: false
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, "inquiries");
    } finally {
      setIsSubmitting(false);
    }
  };

  const fadeIn = {
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.6 }
  };

  return (
    <main className="container max-w-[960px] mx-auto px-5 py-12 md:py-20">
      <motion.div {...fadeIn}>
        <div className="text-center mb-12">
          <h1 className="text-3xl md:text-4xl font-extrabold text-[#0F172A] mb-4">내 고철 팔기</h1>
          <p className="text-slate-500 text-sm md:text-base leading-relaxed">
            고객의 건강과 행복을 기원합니다.<br />
            단일 거래, 재고정리, 불용 재고 처리 등 모든 물품 가능합니다.
          </p>
        </div>

        {isSuccess ? (
          <div className="professional-card p-12 text-center">
            <div className="w-20 h-20 bg-green-50 text-green-500 rounded-full flex items-center justify-center mx-auto mb-6">
              <CheckCircle2 size={48} />
            </div>
            <h2 className="text-2xl font-bold mb-4">문의가 성공적으로 접수되었습니다!</h2>
            <p className="text-slate-500 mb-8">확인 후 신속하게 연락드리겠습니다.</p>
            <button 
              onClick={() => setIsSuccess(false)}
              className="bg-[#2563EB] text-white px-8 py-3 rounded-lg font-bold"
            >
              추가 문의하기
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-12">
            {/* 기본정보 */}
            <section>
              <h2 className="text-2xl font-bold text-[#0F172A] mb-6">기본정보</h2>
              <div className="space-y-4">
                <div className="flex flex-col md:flex-row md:items-center border-b border-slate-200 py-2">
                  <label className="w-full md:w-40 text-slate-600 font-medium mb-1 md:mb-0">
                    성함/업체명 <span className="text-red-500">*</span>
                  </label>
                  <input 
                    required
                    className="flex-1 bg-transparent outline-none p-2"
                    value={formData.name}
                    onChange={e => setFormData({...formData, name: e.target.value})}
                  />
                </div>
                <div className="flex flex-col md:flex-row md:items-center border-b border-slate-200 py-2">
                  <label className="w-full md:w-40 text-slate-600 font-medium mb-1 md:mb-0">
                    연락 받으실 번호 <span className="text-red-500">*</span>
                  </label>
                  <input 
                    required
                    className="flex-1 bg-transparent outline-none p-2"
                    value={formData.phone}
                    onChange={e => setFormData({...formData, phone: e.target.value})}
                  />
                </div>
                <div className="flex flex-col md:flex-row md:items-center border-b border-slate-200 py-2">
                  <label className="w-full md:w-40 text-slate-600 font-medium mb-1 md:mb-0">
                    품명 <span className="text-red-500">*</span>
                  </label>
                  <input 
                    required
                    className="flex-1 bg-transparent outline-none p-2"
                    value={formData.itemName}
                    onChange={e => setFormData({...formData, itemName: e.target.value})}
                  />
                </div>
                <div className="flex flex-col md:flex-row md:items-center border-b border-slate-200 py-2">
                  <label className="w-full md:w-40 text-slate-600 font-medium mb-1 md:mb-0">
                    중량 <span className="text-red-500">*</span>
                  </label>
                  <input 
                    required
                    className="flex-1 bg-transparent outline-none p-2"
                    value={formData.weight}
                    onChange={e => setFormData({...formData, weight: e.target.value})}
                  />
                </div>
                <div className="flex flex-col md:flex-row md:items-center border-b border-slate-200 py-2">
                  <label className="w-full md:w-40 text-slate-600 font-medium mb-1 md:mb-0">
                    E-Mail
                  </label>
                  <input 
                    type="email"
                    className="flex-1 bg-transparent outline-none p-2"
                    value={formData.email}
                    onChange={e => setFormData({...formData, email: e.target.value})}
                  />
                </div>
              </div>
            </section>

            {/* 문의 내용 */}
            <section>
              <h2 className="text-2xl font-bold text-[#0F172A] mb-6">문의 내용</h2>
              <div className="border border-slate-200 rounded-lg p-4 mb-6">
                <textarea 
                  placeholder="매각물품, 상태, 물품 위치 등"
                  className="w-full h-48 outline-none resize-none"
                  value={formData.content}
                  onChange={e => setFormData({...formData, content: e.target.value})}
                />
              </div>
              
              <div className="space-y-4">
                <div className="flex flex-col md:flex-row border-b border-slate-200 py-4">
                  <label className="w-full md:w-40 text-slate-500 text-sm mb-2 md:mb-0">파일첨부</label>
                  <div className="flex-1 space-y-2">
                    <input type="file" className="text-sm text-slate-500" disabled />
                    <input type="file" className="text-sm text-slate-500" disabled />
                    <input type="file" className="text-sm text-slate-500" disabled />
                    <p className="text-red-500 text-xs font-bold">첨부파일 최대 용량은 20MB 입니다. (현재 텍스트 문의만 가능합니다)</p>
                  </div>
                </div>
              </div>
            </section>

            <div className="flex items-center gap-2 mb-10">
              <input 
                type="checkbox" 
                id="agree" 
                checked={formData.agree}
                onChange={e => setFormData({...formData, agree: e.target.checked})}
              />
              <label htmlFor="agree" className="text-sm font-bold text-slate-700 cursor-pointer">
                개인정보제공 동의
              </label>
            </div>

            <button 
              type="submit"
              disabled={isSubmitting}
              className="w-full md:w-64 mx-auto block bg-[#4472C4] hover:bg-[#365BA1] text-white py-4 rounded font-bold text-lg transition-colors shadow-lg"
            >
              {isSubmitting ? "전송 중..." : "문의 등록하기"}
            </button>
          </form>
        )}

        {/* 기존 연락처 정보 하단 배치 */}
        <div className="mt-24 grid grid-cols-1 md:grid-cols-3 gap-8 pt-12 border-t border-slate-100">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 bg-blue-50 rounded-full flex items-center justify-center text-[#2563EB]">
              <Phone size={20} />
            </div>
            <div>
              <p className="text-xs text-slate-400">전화 상담</p>
              <p className="font-bold">{PHONE_NUMBER}</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 bg-blue-50 rounded-full flex items-center justify-center text-[#2563EB]">
              <MapPin size={20} />
            </div>
            <div>
              <p className="text-xs text-slate-400">사업장 위치</p>
              <p className="font-bold">경남 김해시 전하로123번길 6-19</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 bg-blue-50 rounded-full flex items-center justify-center text-[#2563EB]">
              <Clock size={20} />
            </div>
            <div>
              <p className="text-xs text-slate-400">운영 시간</p>
              <p className="font-bold">09:00 ~ 18:00</p>
            </div>
          </div>
        </div>
      </motion.div>
    </main>
  );
}
