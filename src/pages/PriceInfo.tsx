import { motion } from "motion/react";
import { TrendingUp, AlertCircle, Edit2, Save, X, Plus, Trash2 } from "lucide-react";
import { useState, useEffect } from "react";
import { collection, onSnapshot, query, orderBy, doc, updateDoc, addDoc, deleteDoc, serverTimestamp } from "firebase/firestore";
import { db, handleFirestoreError, OperationType } from "../firebase";
import { useAuth } from "../context/AuthContext";

interface PriceItem {
  id: string;
  name: string;
  unit: string;
  price: string;
  category: "비철스크랩" | "합금 / 특수금속" | "고철 / 기타 스크랩";
  trend: "up" | "down" | "stable";
  order: number;
}

const CATEGORIES = ["비철스크랩", "합금 / 특수금속", "고철 / 기타 스크랩"] as const;

export default function PriceInfo() {
  const { isAdmin } = useAuth();
  const [prices, setPrices] = useState<PriceItem[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<Partial<PriceItem>>({});
  const [isAdding, setIsAdding] = useState(false);

  useEffect(() => {
    const q = query(collection(db, "prices"), orderBy("order", "asc"));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const priceData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as PriceItem[];
      setPrices(priceData);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, "prices");
    });

    return () => unsubscribe();
  }, []);

  const handleEdit = (item: PriceItem) => {
    setEditingId(item.id);
    setEditForm(item);
  };

  const handleSave = async (id: string) => {
    try {
      const docRef = doc(db, "prices", id);
      await updateDoc(docRef, {
        ...editForm,
        updatedAt: serverTimestamp()
      });
      setEditingId(null);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `prices/${id}`);
    }
  };

  const handleAdd = async (category: typeof CATEGORIES[number]) => {
    try {
      await addDoc(collection(db, "prices"), {
        name: "새 품목",
        unit: "1kg",
        price: "0원",
        category: category,
        trend: "stable",
        order: prices.length > 0 ? Math.max(...prices.map(p => p.order)) + 1 : 0,
        updatedAt: serverTimestamp()
      });
      setIsAdding(false);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, "prices");
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("정말 삭제하시겠습니까?")) return;
    try {
      await deleteDoc(doc(db, "prices", id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `prices/${id}`);
    }
  };

  const fadeIn = {
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.6 }
  };

  const groupedPrices = CATEGORIES.reduce((acc, category) => {
    acc[category] = prices.filter(p => p.category === category);
    return acc;
  }, {} as Record<string, PriceItem[]>);

  return (
    <main className="container max-w-[1200px] mx-auto px-5 py-12 md:py-20">
      <motion.div {...fadeIn}>
        <div className="section-indicator">시세정보</div>
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-12 gap-4">
          <div>
            <h1 className="text-3xl font-extrabold text-[#0F172A] mb-2">오늘의 매입 시세</h1>
            <p className="text-slate-500">실시간 시장 상황을 반영한 품목별 매입 단가입니다.</p>
          </div>
          <div className="bg-blue-50 px-4 py-2 rounded-lg text-xs font-bold text-[#2563EB] flex items-center gap-2">
            <TrendingUp size={14} />
            실시간 시세 반영 중
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-12">
          {CATEGORIES.map((category, idx) => (
            <div key={category} className="flex flex-col">
              <div className={`p-4 rounded-t-xl text-center font-bold text-white shadow-lg ${
                idx === 0 ? "bg-[#2563EB]" : idx === 1 ? "bg-[#0F172A]" : "bg-[#2563EB]"
              }`}>
                {category}
              </div>
              <div className="professional-card rounded-t-none overflow-hidden border-t-0 flex-grow">
                <table className="w-full text-left border-collapse">
                  <tbody className="divide-y divide-slate-50">
                    {groupedPrices[category]?.map((item) => (
                      <tr key={item.id} className="hover:bg-slate-50/50 transition-colors group">
                        <td className="p-4">
                          {editingId === item.id ? (
                            <input 
                              className="border rounded px-2 py-1 w-full font-bold text-sm"
                              value={editForm.name}
                              onChange={e => setEditForm({...editForm, name: e.target.value})}
                            />
                          ) : (
                            <div className="flex flex-col">
                              <span className="font-bold text-slate-800 text-sm">{item.name}</span>
                              {isAdmin && (
                                <div className="flex gap-2 mt-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                  <button onClick={() => handleEdit(item)} className="text-blue-600 hover:text-blue-800"><Edit2 size={12} /></button>
                                  <button onClick={() => handleDelete(item.id)} className="text-red-400 hover:text-red-600"><Trash2 size={12} /></button>
                                </div>
                              )}
                            </div>
                          )}
                        </td>
                        <td className="p-4 text-right">
                          {editingId === item.id ? (
                            <div className="flex flex-col gap-2">
                              <input 
                                className="border rounded px-2 py-1 w-full text-right font-bold text-[#E11D48] text-sm"
                                value={editForm.price}
                                onChange={e => setEditForm({...editForm, price: e.target.value})}
                              />
                              <div className="flex justify-end gap-2">
                                <button onClick={() => handleSave(item.id)} className="text-green-600"><Save size={16} /></button>
                                <button onClick={() => setEditingId(null)} className="text-slate-400"><X size={16} /></button>
                              </div>
                            </div>
                          ) : (
                            <div className="flex flex-col items-end">
                              <span className="font-bold text-slate-900">{item.price}</span>
                              <div className="flex items-center gap-1 mt-1">
                                <span className="text-[10px] text-slate-400">{item.unit}</span>
                                {item.trend === "up" && <span className="text-[#EF4444] text-[10px] font-bold">▲</span>}
                                {item.trend === "down" && <span className="text-blue-500 text-[10px] font-bold">▼</span>}
                                {item.trend === "stable" && <span className="text-slate-300 text-[10px] font-bold">-</span>}
                              </div>
                            </div>
                          )}
                        </td>
                      </tr>
                    ))}
                    {isAdmin && (
                      <tr>
                        <td colSpan={2} className="p-4">
                          <button 
                            onClick={() => handleAdd(category)}
                            className="w-full py-2 border-2 border-dashed border-slate-200 rounded-lg text-slate-400 hover:border-[#2563EB] hover:text-[#2563EB] transition-all flex items-center justify-center gap-2 text-sm font-bold"
                          >
                            <Plus size={16} /> 품목 추가
                          </button>
                        </td>
                      </tr>
                    )}
                    {(!groupedPrices[category] || groupedPrices[category].length === 0) && !isAdmin && (
                      <tr>
                        <td colSpan={2} className="p-8 text-center text-slate-400 text-sm">
                          등록된 품목이 없습니다.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          ))}
        </div>

        <div className="bg-amber-50 border border-amber-100 p-6 rounded-2xl flex items-start gap-4">
          <AlertCircle className="text-amber-500 shrink-0 mt-0.5" size={20} />
          <div className="text-sm text-amber-800 leading-relaxed">
            <p className="font-bold mb-1">안내사항</p>
            <ul className="list-disc list-inside space-y-1 opacity-80">
              <li>위 시세는 시장 상황에 따라 실시간으로 변동될 수 있습니다.</li>
              <li>대량 매입이나 정기 거래의 경우 별도의 우대 단가를 적용해 드립니다.</li>
              <li>정확한 견적은 현장 확인 또는 사진 전송을 통해 안내받으실 수 있습니다.</li>
            </ul>
          </div>
        </div>
      </motion.div>
    </main>
  );
}
