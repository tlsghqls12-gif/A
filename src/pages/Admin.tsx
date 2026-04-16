import { motion } from "motion/react";
import React, { useState, useEffect } from "react";
import { collection, onSnapshot, query, orderBy, doc, updateDoc, deleteDoc, getDoc, setDoc } from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { db, storage, handleFirestoreError, OperationType } from "../firebase";
import { useAuth } from "../context/AuthContext";
import { Navigate } from "react-router-dom";
import { Mail, Phone, Calendar, Trash2, CheckCircle, Clock, Settings, Image as ImageIcon, Save, Loader2 } from "lucide-react";

interface Inquiry {
  id: string;
  name: string;
  phone: string;
  itemName: string;
  weight: string;
  email: string;
  content: string;
  status: "new" | "read" | "completed";
  createdAt: any;
}

interface SiteSettings {
  heroImageUrl: string;
  aboutImageUrl: string;
}

export default function Admin() {
  const { isAdmin, loading } = useAuth();
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [settings, setSettings] = useState<SiteSettings>({ heroImageUrl: "", aboutImageUrl: "" });
  const [activeTab, setActiveTab] = useState<"inquiries" | "settings">("inquiries");
  const [isUploading, setIsUploading] = useState<string | null>(null);

  useEffect(() => {
    if (!isAdmin) return;

    // Fetch inquiries
    const q = query(collection(db, "inquiries"), orderBy("createdAt", "desc"));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Inquiry[];
      setInquiries(data);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, "inquiries");
    });

    // Fetch settings
    const fetchSettings = async () => {
      const settingsDoc = await getDoc(doc(db, "settings", "app"));
      if (settingsDoc.exists()) {
        setSettings(settingsDoc.data() as SiteSettings);
      }
    };
    fetchSettings();

    return () => unsubscribe();
  }, [isAdmin]);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>, field: keyof SiteSettings) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(field);
    try {
      const storageRef = ref(storage, `settings/${field}_${Date.now()}`);
      await uploadBytes(storageRef, file);
      const url = await getDownloadURL(storageRef);
      setSettings({ ...settings, [field]: url });
    } catch (error) {
      console.error("Upload failed:", error);
      alert("이미지 업로드에 실패했습니다.");
    } finally {
      setIsUploading(null);
    }
  };

  if (loading) return <div className="p-20 text-center">로딩 중...</div>;
  if (!isAdmin) return <Navigate to="/" replace />;

  const handleStatusUpdate = async (id: string, status: string) => {
    try {
      await updateDoc(doc(db, "inquiries", id), { status });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `inquiries/${id}`);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("정말 삭제하시겠습니까?")) return;
    try {
      await deleteDoc(doc(db, "inquiries", id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `inquiries/${id}`);
    }
  };

  const handleSettingsSave = async () => {
    try {
      await setDoc(doc(db, "settings", "app"), settings);
      alert("설정이 저장되었습니다.");
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, "settings/app");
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
        <div className="section-indicator">관리자 페이지</div>
        
        <div className="flex gap-4 mb-8">
          <button 
            onClick={() => setActiveTab("inquiries")}
            className={`px-6 py-2 rounded-xl font-bold transition-all flex items-center gap-2 ${
              activeTab === "inquiries" ? "bg-[#2563EB] text-white" : "bg-slate-100 text-slate-500 hover:bg-slate-200"
            }`}
          >
            <Mail size={18} /> 문의 내역
          </button>
          <button 
            onClick={() => setActiveTab("settings")}
            className={`px-6 py-2 rounded-xl font-bold transition-all flex items-center gap-2 ${
              activeTab === "settings" ? "bg-[#2563EB] text-white" : "bg-slate-100 text-slate-500 hover:bg-slate-200"
            }`}
          >
            <Settings size={18} /> 사이트 설정
          </button>
        </div>

        {activeTab === "inquiries" ? (
          <>
            <h2 className="text-2xl font-extrabold text-[#0F172A] mb-8">고객 문의 내역</h2>
            <div className="space-y-6">
              {inquiries.map((inquiry) => (
                <div 
                  key={inquiry.id} 
                  className={`professional-card p-6 border-l-4 ${
                    inquiry.status === 'new' ? 'border-l-blue-500' : 
                    inquiry.status === 'read' ? 'border-l-amber-500' : 'border-l-green-500'
                  }`}
                >
                  <div className="flex flex-col md:flex-row justify-between gap-4 mb-4">
                    <div className="flex flex-wrap items-center gap-3">
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${
                        inquiry.status === 'new' ? 'bg-blue-100 text-blue-600' : 
                        inquiry.status === 'read' ? 'bg-amber-100 text-amber-600' : 'bg-green-100 text-green-600'
                      }`}>
                        {inquiry.status}
                      </span>
                      <h3 className="text-lg font-bold text-slate-800">{inquiry.name}</h3>
                      <span className="text-slate-400 text-sm flex items-center gap-1">
                        <Calendar size={14} />
                        {inquiry.createdAt?.toDate().toLocaleDateString()}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <button 
                        onClick={() => handleStatusUpdate(inquiry.id, 'read')}
                        className="p-2 text-amber-600 hover:bg-amber-50 rounded-lg transition-colors"
                        title="읽음 처리"
                      >
                        <Clock size={18} />
                      </button>
                      <button 
                        onClick={() => handleStatusUpdate(inquiry.id, 'completed')}
                        className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                        title="완료 처리"
                      >
                        <CheckCircle size={18} />
                      </button>
                      <button 
                        onClick={() => handleDelete(inquiry.id)}
                        className="p-2 text-red-400 hover:bg-red-50 rounded-lg transition-colors"
                        title="삭제"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4 bg-slate-50 p-4 rounded-xl text-sm">
                    <div className="flex items-center gap-2">
                      <Phone size={14} className="text-slate-400" />
                      <span className="font-bold">{inquiry.phone}</span>
                    </div>
                    {inquiry.email && (
                      <div className="flex items-center gap-2">
                        <Mail size={14} className="text-slate-400" />
                        <span>{inquiry.email}</span>
                      </div>
                    )}
                    <div className="flex items-center gap-2">
                      <span className="text-slate-400">품명:</span>
                      <span className="font-bold">{inquiry.itemName}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-slate-400">중량:</span>
                      <span className="font-bold">{inquiry.weight}</span>
                    </div>
                  </div>

                  <div className="text-slate-600 text-sm whitespace-pre-wrap leading-relaxed">
                    {inquiry.content}
                  </div>
                </div>
              ))}

              {inquiries.length === 0 && (
                <div className="text-center py-20 text-slate-400">
                  <Mail size={48} className="mx-auto mb-4 opacity-20" />
                  <p>접수된 문의가 없습니다.</p>
                </div>
              )}
            </div>
          </>
        ) : (
          <div className="space-y-8">
            <h2 className="text-2xl font-extrabold text-[#0F172A] mb-8">사이트 설정 관리</h2>
            
            <div className="professional-card p-8 space-y-8">
              <div>
                <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
                  <ImageIcon size={20} className="text-[#2563EB]" /> 메인 페이지 배경 이미지
                </h3>
                <div className="flex items-center gap-4 mb-4">
                  <label className="cursor-pointer bg-white border border-slate-200 px-4 py-2 rounded-lg hover:bg-slate-50 transition-all flex items-center gap-2 text-sm font-bold">
                    <ImageIcon size={18} /> 파일 업로드
                    <input type="file" className="hidden" accept="image/*" onChange={(e) => handleFileUpload(e, "heroImageUrl")} />
                  </label>
                  {isUploading === "heroImageUrl" && <Loader2 className="animate-spin text-blue-500" size={20} />}
                </div>
                {settings.heroImageUrl && (
                  <div className="h-40 rounded-xl overflow-hidden border">
                    <img src={settings.heroImageUrl} alt="Preview" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                  </div>
                )}
              </div>

              <div>
                <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
                  <ImageIcon size={20} className="text-[#2563EB]" /> 회사소개 페이지 이미지
                </h3>
                <div className="flex items-center gap-4 mb-4">
                  <label className="cursor-pointer bg-white border border-slate-200 px-4 py-2 rounded-lg hover:bg-slate-50 transition-all flex items-center gap-2 text-sm font-bold">
                    <ImageIcon size={18} /> 파일 업로드
                    <input type="file" className="hidden" accept="image/*" onChange={(e) => handleFileUpload(e, "aboutImageUrl")} />
                  </label>
                  {isUploading === "aboutImageUrl" && <Loader2 className="animate-spin text-blue-500" size={20} />}
                </div>
                {settings.aboutImageUrl && (
                  <div className="h-40 rounded-xl overflow-hidden border">
                    <img src={settings.aboutImageUrl} alt="Preview" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                  </div>
                )}
              </div>

              <div className="flex justify-end">
                <button 
                  onClick={handleSettingsSave}
                  className="bg-[#2563EB] text-white px-8 py-3 rounded-xl font-bold hover:bg-[#1E40AF] transition-all flex items-center gap-2"
                >
                  <Save size={20} /> 설정 저장하기
                </button>
              </div>
            </div>
          </div>
        )}
      </motion.div>
    </main>
  );
}
