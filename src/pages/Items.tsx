import { motion, AnimatePresence } from "motion/react";
import { Package, CheckCircle2, Plus, Trash2, Edit2, Save, X, ChevronLeft, ChevronRight, Image as ImageIcon, Loader2 } from "lucide-react";
import React, { useState, useEffect } from "react";
import { collection, onSnapshot, query, orderBy, doc, updateDoc, addDoc, deleteDoc, serverTimestamp } from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { db, storage, handleFirestoreError, OperationType } from "../firebase";
import { useAuth } from "../context/AuthContext";

interface ItemPost {
  id: string;
  title: string;
  content: string;
  category: string;
  imageUrl?: string;
  createdAt: any;
  authorUid: string;
}

const ITEMS_PER_PAGE = 9;

export default function Items() {
  const { isAdmin, user } = useAuth();
  const [items, setItems] = useState<ItemPost[]>([]);
  const [isAdding, setIsAdding] = useState(false);
  const [newPost, setNewPost] = useState({ title: "", content: "", category: "구리 / 동", imageUrl: "" });
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<Partial<ItemPost>>({});
  const [selectedItem, setSelectedItem] = useState<ItemPost | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [isUploading, setIsUploading] = useState(false);

  useEffect(() => {
    const q = query(collection(db, "items"), orderBy("createdAt", "desc"));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const itemData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as ItemPost[];
      setItems(itemData);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, "items");
    });

    return () => unsubscribe();
  }, []);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>, isEdit = false) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    try {
      const storageRef = ref(storage, `items/${Date.now()}_${file.name}`);
      await uploadBytes(storageRef, file);
      const url = await getDownloadURL(storageRef);
      if (isEdit) {
        setEditForm({ ...editForm, imageUrl: url });
      } else {
        setNewPost({ ...newPost, imageUrl: url });
      }
    } catch (error) {
      console.error("Upload failed:", error);
      alert("이미지 업로드에 실패했습니다.");
    } finally {
      setIsUploading(false);
    }
  };

  const handleCreate = async () => {
    if (!user || !newPost.title) return;
    try {
      await addDoc(collection(db, "items"), {
        ...newPost,
        authorUid: user.uid,
        createdAt: serverTimestamp()
      });
      setIsAdding(false);
      setNewPost({ title: "", content: "", category: "구리 / 동", imageUrl: "" });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, "items");
    }
  };

  const handleDelete = async (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    if (!window.confirm("정말 삭제하시겠습니까?")) return;
    try {
      await deleteDoc(doc(db, "items", id));
      if (selectedItem?.id === id) setSelectedItem(null);
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `items/${id}`);
    }
  };

  const handleUpdate = async (id: string) => {
    try {
      await updateDoc(doc(db, "items", id), {
        ...editForm
      });
      setEditingId(null);
      if (selectedItem?.id === id) {
        setSelectedItem({ ...selectedItem, ...editForm } as ItemPost);
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `items/${id}`);
    }
  };

  const totalPages = Math.ceil(items.length / ITEMS_PER_PAGE);
  const paginatedItems = items.slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE);

  const fadeIn = {
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.6 }
  };

  return (
    <main className="container max-w-[1200px] mx-auto px-5 py-12 md:py-20">
      <motion.div {...fadeIn}>
        <div className="section-indicator">매입품목</div>
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-extrabold text-[#0F172A] mb-2">취급 품목 안내</h1>
            <p className="text-[#64748B]">골든스테이트에서 매입하는 주요 품목 게시판입니다.</p>
          </div>
          {isAdmin && (
            <button 
              onClick={() => setIsAdding(true)}
              className="bg-[#2563EB] text-white px-4 py-2 rounded-lg font-bold hover:bg-[#1E40AF] transition-all flex items-center gap-2"
            >
              <Plus size={20} /> 품목 추가
            </button>
          )}
        </div>

        {isAdding && (
          <div className="professional-card p-8 mb-12 border-blue-200 bg-blue-50/30">
            <h3 className="text-xl font-bold mb-6">새 매입 품목 등록</h3>
            <div className="space-y-4">
              <input 
                placeholder="제목 (예: 구리 매입 안내)"
                className="w-full p-3 border rounded-xl"
                value={newPost.title}
                onChange={e => setNewPost({...newPost, title: e.target.value})}
              />
              <select 
                className="w-full p-3 border rounded-xl"
                value={newPost.category}
                onChange={e => setNewPost({...newPost, category: e.target.value})}
              >
                <option>구리 / 동</option>
                <option>알루미늄</option>
                <option>스테인리스 / 특수금속</option>
                <option>고철 / 비철</option>
              </select>
              <textarea 
                placeholder="상세 내용"
                className="w-full p-3 border rounded-xl h-32"
                value={newPost.content}
                onChange={e => setNewPost({...newPost, content: e.target.value})}
              />
              <div className="flex flex-col gap-2">
                <label className="text-sm font-bold text-slate-600">이미지 첨부</label>
                <div className="flex items-center gap-4">
                  <label className="cursor-pointer bg-white border border-slate-200 px-4 py-2 rounded-lg hover:bg-slate-50 transition-all flex items-center gap-2 text-sm font-bold">
                    <ImageIcon size={18} /> 파일 선택
                    <input type="file" className="hidden" accept="image/*" onChange={handleFileUpload} />
                  </label>
                  {isUploading && <Loader2 className="animate-spin text-blue-500" size={20} />}
                  {newPost.imageUrl && <span className="text-xs text-green-600 font-bold">업로드 완료</span>}
                </div>
                {newPost.imageUrl && (
                  <img src={newPost.imageUrl} className="w-20 h-20 object-cover rounded-lg border mt-2" alt="Preview" />
                )}
              </div>
              <div className="flex gap-3 justify-end">
                <button onClick={() => setIsAdding(false)} className="px-6 py-2 text-slate-500 font-bold">취소</button>
                <button onClick={handleCreate} disabled={isUploading} className="px-6 py-2 bg-[#2563EB] text-white rounded-lg font-bold disabled:opacity-50">등록하기</button>
              </div>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {paginatedItems.map((item) => (
            <div 
              key={item.id} 
              onClick={() => setSelectedItem(item)}
              className="professional-card overflow-hidden group cursor-pointer hover:shadow-xl transition-all flex flex-col"
            >
              <div className="relative h-48 bg-slate-100 overflow-hidden">
                {item.imageUrl ? (
                  <img 
                    src={item.imageUrl} 
                    alt={item.title} 
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-slate-300">
                    <Package size={48} />
                  </div>
                )}
                <div className="absolute top-4 left-4">
                  <span className="bg-white/90 backdrop-blur-sm text-[#2563EB] text-[10px] font-bold px-2 py-1 rounded shadow-sm">
                    {item.category}
                  </span>
                </div>
              </div>
              <div className="p-6 flex-grow">
                <div className="flex justify-between items-start mb-2">
                  <h3 className="text-lg font-bold text-slate-800 line-clamp-1">{item.title}</h3>
                  {isAdmin && (
                    <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
                      <button 
                        onClick={(e) => { 
                          e.stopPropagation(); 
                          setEditingId(item.id); 
                          setEditForm(item); 
                        }} 
                        className="text-blue-600 hover:bg-blue-50 p-1 rounded"
                      >
                        <Edit2 size={16} />
                      </button>
                      <button 
                        onClick={(e) => handleDelete(e, item.id)} 
                        className="text-red-400 hover:bg-red-50 p-1 rounded"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  )}
                </div>
                <p className="text-slate-500 text-sm line-clamp-2 leading-relaxed">{item.content}</p>
              </div>
            </div>
          ))}
        </div>

        {items.length === 0 && !isAdding && (
          <div className="text-center py-20 text-slate-400">
            <Package size={48} className="mx-auto mb-4 opacity-20" />
            <p>등록된 매입 품목이 없습니다.</p>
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
        {selectedItem && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-5">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedItem(null)}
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
                  onClick={() => setSelectedItem(null)}
                  className="w-10 h-10 bg-white/80 backdrop-blur-sm rounded-full flex items-center justify-center text-slate-500 hover:text-slate-800 transition-all shadow-lg"
                >
                  <X size={24} />
                </button>
              </div>

              <div className="overflow-y-auto">
                {selectedItem.imageUrl && (
                  <div className="w-full h-[400px]">
                    <img 
                      src={selectedItem.imageUrl} 
                      alt={selectedItem.title} 
                      className="w-full h-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                  </div>
                )}
                <div className="p-8 md:p-12">
                  <span className="inline-block bg-blue-50 text-[#2563EB] text-xs font-bold px-3 py-1 rounded-full mb-4">
                    {selectedItem.category}
                  </span>
                  <h2 className="text-3xl font-extrabold text-slate-900 mb-6 leading-tight">
                    {selectedItem.title}
                  </h2>
                  <div className="prose prose-slate max-w-none">
                    <p className="text-slate-600 text-lg leading-relaxed whitespace-pre-wrap">
                      {selectedItem.content}
                    </p>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Edit Modal (Simple overlay for now) */}
      <AnimatePresence>
        {editingId && (
          <div className="fixed inset-0 z-[110] flex items-center justify-center p-5">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative w-full max-w-[600px] bg-white rounded-3xl shadow-2xl p-8"
            >
              <h3 className="text-xl font-bold mb-6">품목 수정</h3>
              <div className="space-y-4">
                <input 
                  className="w-full p-3 border rounded-xl font-bold"
                  value={editForm.title}
                  onChange={e => setEditForm({...editForm, title: e.target.value})}
                />
                <textarea 
                  className="w-full p-3 border rounded-xl h-48"
                  value={editForm.content}
                  onChange={e => setEditForm({...editForm, content: e.target.value})}
                />
                <div className="flex flex-col gap-2">
                  <label className="text-sm font-bold text-slate-600">이미지 수정</label>
                  <div className="flex items-center gap-4">
                    <label className="cursor-pointer bg-white border border-slate-200 px-4 py-2 rounded-lg hover:bg-slate-50 transition-all flex items-center gap-2 text-sm font-bold">
                      <ImageIcon size={18} /> 파일 선택
                      <input type="file" className="hidden" accept="image/*" onChange={(e) => handleFileUpload(e, true)} />
                    </label>
                    {isUploading && <Loader2 className="animate-spin text-blue-500" size={20} />}
                  </div>
                  {editForm.imageUrl && (
                    <img src={editForm.imageUrl} className="w-20 h-20 object-cover rounded-lg border mt-2" alt="Preview" />
                  )}
                </div>
                <div className="flex justify-end gap-3 mt-6">
                  <button onClick={() => setEditingId(null)} className="px-6 py-2 text-slate-500 font-bold">취소</button>
                  <button onClick={() => handleUpdate(editingId)} disabled={isUploading} className="px-6 py-2 bg-[#2563EB] text-white rounded-lg font-bold disabled:opacity-50">저장하기</button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </main>
  );
}

