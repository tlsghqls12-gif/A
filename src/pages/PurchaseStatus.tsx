import { motion, AnimatePresence } from "motion/react";
import { TrendingUp, MapPin, Calendar, Plus, Trash2, Package, X, ChevronLeft, ChevronRight, Image as ImageIcon, Loader2 } from "lucide-react";
import React, { useState, useEffect } from "react";
import { collection, onSnapshot, query, orderBy, addDoc, deleteDoc, doc, serverTimestamp } from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { db, storage, handleFirestoreError, OperationType } from "../firebase";
import { useAuth } from "../context/AuthContext";

interface PurchaseStatus {
  id: string;
  title: string;
  location: string;
  imageUrl?: string;
  createdAt: any;
}

const ITEMS_PER_PAGE = 9;

export default function PurchaseStatusPage() {
  const { isAdmin } = useAuth();
  const [statuses, setStatuses] = useState<PurchaseStatus[]>([]);
  const [isAdding, setIsAdding] = useState(false);
  const [newStatus, setNewStatus] = useState({ title: "", location: "", imageUrl: "" });
  const [selectedStatus, setSelectedStatus] = useState<PurchaseStatus | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [isUploading, setIsUploading] = useState(false);

  useEffect(() => {
    const q = query(collection(db, "purchase_status"), orderBy("createdAt", "desc"));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as PurchaseStatus[];
      setStatuses(data);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, "purchase_status");
    });

    return () => unsubscribe();
  }, []);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    try {
      const storageRef = ref(storage, `status/${Date.now()}_${file.name}`);
      await uploadBytes(storageRef, file);
      const url = await getDownloadURL(storageRef);
      setNewStatus({ ...newStatus, imageUrl: url });
    } catch (error) {
      console.error("Upload failed:", error);
      alert("이미지 업로드에 실패했습니다.");
    } finally {
      setIsUploading(false);
    }
  };

  const handleAdd = async () => {
    if (!newStatus.title || !newStatus.location) return;
    try {
      await addDoc(collection(db, "purchase_status"), {
        ...newStatus,
        createdAt: serverTimestamp()
      });
      setNewStatus({ title: "", location: "", imageUrl: "" });
      setIsAdding(false);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, "purchase_status");
    }
  };

  const handleDelete = async (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    if (!window.confirm("정말 삭제하시겠습니까?")) return;
    try {
      await deleteDoc(doc(db, "purchase_status", id));
      if (selectedStatus?.id === id) setSelectedStatus(null);
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `purchase_status/${id}`);
    }
  };

  const totalPages = Math.ceil(statuses.length / ITEMS_PER_PAGE);
  const paginatedStatuses = statuses.slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE);

  const fadeIn = {
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.6 }
  };

  return (
    <main className="container max-w-[1200px] mx-auto px-5 py-12 md:py-20">
      <motion.div {...fadeIn}>
        <div className="section-indicator">매입현황</div>
        <div className="flex justify-between items-center mb-12">
          <div>
            <h1 className="text-3xl font-extrabold text-[#0F172A] mb-2">실시간 매입 현황</h1>
            <p className="text-slate-500">골든스테이트의 최근 매입 활동 내역입니다.</p>
          </div>
          {isAdmin && (
            <button 
              onClick={() => setIsAdding(true)}
              className="bg-[#2563EB] text-white px-4 py-2 rounded-lg font-bold hover:bg-[#1E40AF] transition-all flex items-center gap-2"
            >
              <Plus size={20} /> 현황 추가
            </button>
          )}
        </div>

        {isAdding && (
          <div className="professional-card p-8 mb-12 border-blue-200 bg-blue-50/30">
            <h3 className="text-xl font-bold mb-6">새 매입 현황 등록</h3>
            <div className="space-y-4">
              <input 
                placeholder="제목 (예: 김해 지역 고철 매입)"
                className="w-full p-3 border rounded-xl"
                value={newStatus.title}
                onChange={e => setNewStatus({...newStatus, title: e.target.value})}
              />
              <input 
                placeholder="위치 (예: 경남 김해시 전하동)"
                className="w-full p-3 border rounded-xl"
                value={newStatus.location}
                onChange={e => setNewStatus({...newStatus, location: e.target.value})}
              />
              <div className="flex flex-col gap-2">
                <label className="text-sm font-bold text-slate-600">이미지 첨부</label>
                <div className="flex items-center gap-4">
                  <label className="cursor-pointer bg-white border border-slate-200 px-4 py-2 rounded-lg hover:bg-slate-50 transition-all flex items-center gap-2 text-sm font-bold">
                    <ImageIcon size={18} /> 파일 선택
                    <input type="file" className="hidden" accept="image/*" onChange={handleFileUpload} />
                  </label>
                  {isUploading && <Loader2 className="animate-spin text-blue-500" size={20} />}
                  {newStatus.imageUrl && <span className="text-xs text-green-600 font-bold">업로드 완료</span>}
                </div>
                {newStatus.imageUrl && (
                  <img src={newStatus.imageUrl} className="w-20 h-20 object-cover rounded-lg border mt-2" alt="Preview" />
                )}
              </div>
              <div className="flex gap-3 justify-end">
                <button onClick={() => setIsAdding(false)} className="px-6 py-2 text-slate-500 font-bold">취소</button>
                <button onClick={handleAdd} disabled={isUploading} className="px-6 py-2 bg-[#2563EB] text-white rounded-lg font-bold disabled:opacity-50">등록하기</button>
              </div>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {paginatedStatuses.map((status) => (
            <div 
              key={status.id} 
              onClick={() => setSelectedStatus(status)}
              className="professional-card overflow-hidden group cursor-pointer hover:shadow-xl transition-all flex flex-col"
            >
              <div className="relative h-48 bg-slate-100 overflow-hidden">
                {status.imageUrl ? (
                  <img 
                    src={status.imageUrl} 
                    alt={status.title} 
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-slate-300">
                    <TrendingUp size={48} />
                  </div>
                )}
              </div>
              <div className="p-6 flex-grow">
                <div className="flex justify-between items-start mb-4">
                  <h3 className="text-lg font-bold text-slate-800 line-clamp-1">{status.title}</h3>
                  {isAdmin && (
                    <button 
                      onClick={(e) => handleDelete(e, status.id)}
                      className="text-red-400 hover:text-red-600 opacity-0 group-hover:opacity-100 transition-opacity p-1"
                    >
                      <Trash2 size={18} />
                    </button>
                  )}
                </div>
                <div className="flex flex-col gap-2 text-sm text-slate-400">
                  <span className="flex items-center gap-1">
                    <MapPin size={14} />
                    {status.location}
                  </span>
                  <span className="flex items-center gap-1">
                    <Calendar size={14} />
                    {status.createdAt?.toDate().toLocaleDateString()}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>

        {statuses.length === 0 && !isAdding && (
          <div className="text-center py-20 text-slate-400">
            <Package size={48} className="mx-auto mb-4 opacity-20" />
            <p>등록된 매입 현황이 없습니다.</p>
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex justify-center items-center gap-4 mt-12">
            <button 
              disabled={currentPage === 1}
              onClick={() => setCurrentPage(p => p - 1)}
              className="p-2 rounded-lg border border-slate-200 disabled:opacity-30 hover:bg-slate-50 transition-all"
            >
              <ChevronLeft size={20} />
            </button>
            <div className="flex gap-2">
              {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
                <button
                  key={page}
                  onClick={() => setCurrentPage(page)}
                  className={`w-10 h-10 rounded-lg font-bold transition-all ${
                    currentPage === page ? "bg-[#2563EB] text-white" : "border border-slate-200 text-slate-500 hover:bg-slate-50"
                  }`}
                >
                  {page}
                </button>
              ))}
            </div>
            <button 
              disabled={currentPage === totalPages}
              onClick={() => setCurrentPage(p => p + 1)}
              className="p-2 rounded-lg border border-slate-200 disabled:opacity-30 hover:bg-slate-50 transition-all"
            >
              <ChevronRight size={20} />
            </button>
          </div>
        )}
      </motion.div>

      {/* Detail Modal */}
      <AnimatePresence>
        {selectedStatus && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-5">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedStatus(null)}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-[800px] bg-white rounded-3xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col"
            >
              <div className="absolute top-6 right-6 z-10">
                <button 
                  onClick={() => setSelectedStatus(null)}
                  className="w-10 h-10 bg-white/80 backdrop-blur-sm rounded-full flex items-center justify-center text-slate-500 hover:text-slate-800 transition-all shadow-lg"
                >
                  <X size={24} />
                </button>
              </div>

              <div className="overflow-y-auto">
                {selectedStatus.imageUrl && (
                  <div className="w-full h-[400px]">
                    <img 
                      src={selectedStatus.imageUrl} 
                      alt={selectedStatus.title} 
                      className="w-full h-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                  </div>
                )}
                <div className="p-8 md:p-12">
                  <h2 className="text-3xl font-extrabold text-slate-900 mb-6 leading-tight">
                    {selectedStatus.title}
                  </h2>
                  <div className="flex flex-col gap-3 text-slate-500">
                    <div className="flex items-center gap-2">
                      <MapPin size={18} className="text-[#2563EB]" />
                      <span className="font-bold text-slate-700">위치:</span> {selectedStatus.location}
                    </div>
                    <div className="flex items-center gap-2">
                      <Calendar size={18} className="text-[#2563EB]" />
                      <span className="font-bold text-slate-700">날짜:</span> {selectedStatus.createdAt?.toDate().toLocaleDateString()}
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </main>
  );
}
