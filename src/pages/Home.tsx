import { motion } from "motion/react";
import { TrendingUp, Package, MapPin, ChevronRight } from "lucide-react";
import { Link } from "react-router-dom";
import { useState, useEffect } from "react";
import { collection, onSnapshot, query, orderBy, limit, doc, getDoc } from "firebase/firestore";
import { db } from "../firebase";
import { PHONE_NUMBER } from "../components/Navbar";

interface PurchaseStatus {
  id: string;
  title: string;
  location: string;
  createdAt: any;
}

interface PriceItem {
  id: string;
  name: string;
  price: string;
  trend: "up" | "down" | "stable";
}

export default function Home() {
  const [statuses, setStatuses] = useState<PurchaseStatus[]>([]);
  const [prices, setPrices] = useState<PriceItem[]>([]);
  const [heroImage, setHeroImage] = useState("https://images.unsplash.com/photo-1558494949-ef010cbdcc51?q=80&w=2000&auto=format&fit=crop");

  useEffect(() => {
    // Fetch settings
    const fetchSettings = async () => {
      const settingsDoc = await getDoc(doc(db, "settings", "app"));
      if (settingsDoc.exists() && settingsDoc.data().heroImageUrl) {
        setHeroImage(settingsDoc.data().heroImageUrl);
      }
    };
    fetchSettings();

    // Fetch prices
    const pq = query(collection(db, "prices"), orderBy("order", "asc"), limit(3));
    const unsubscribePrices = onSnapshot(pq, (snapshot) => {
      const data = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as PriceItem[];
      setPrices(data);
    });

    const q = query(collection(db, "purchase_status"), orderBy("createdAt", "desc"), limit(2));
    const unsubscribeStatuses = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as PurchaseStatus[];
      setStatuses(data);
    });
    return () => {
      unsubscribePrices();
      unsubscribeStatuses();
    };
  }, []);

  const fadeIn = {
    initial: { opacity: 0, y: 20 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true },
    transition: { duration: 0.6 }
  };

  return (
    <main className="relative min-h-screen">
      {/* Background Image */}
      <div className="fixed inset-0 -z-10 overflow-hidden">
        <img 
          src={heroImage} 
          alt="background" 
          className="w-full h-full object-cover opacity-10 blur-[2px]"
          referrerPolicy="no-referrer"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-white/80 via-white/40 to-white/90" />
      </div>

      <div className="container max-w-[960px] mx-auto px-5 py-10 md:py-16 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
          {/* Hero Section */}
          <section className="flex flex-col justify-center">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8 }}
            >
              <span className="inline-block bg-[#DBEAFE] text-[#1E40AF] text-xs font-bold px-3 py-1 rounded-full mb-4">
                김해 전하동 금속 매입 전문
              </span>
              <h1 className="text-[42px] font-extrabold text-[#0F172A] leading-[1.2] mb-5">
                정직한 측정,<br />최고의 단가 약속
              </h1>
              <p className="text-lg text-[#475569] leading-relaxed mb-8">
                태리자원과 함께하는 골든스테이트는<br />
                정확한 계량과 투명한 시세 반영을 원칙으로 합니다.
              </p>
              <div className="flex gap-4">
                <Link 
                  to="/contact" 
                  className="inline-block bg-[#F59E0B] hover:bg-[#D97706] text-white px-8 py-4 rounded-lg font-bold shadow-lg shadow-amber-500/20 transition-all transform hover:-translate-y-0.5"
                >
                  시세 문의하기
                </Link>
              </div>
            </motion.div>
          </section>

          {/* Quick Price Preview */}
          <section className="professional-card p-6 md:p-8">
            <motion.div {...fadeIn}>
              <div className="section-indicator">실시간 주요 품목 시세</div>
              <table className="w-full text-left border-collapse">
                <tbody className="divide-y divide-slate-50">
                  {prices.map((item) => (
                    <tr key={item.id} className="group">
                      <td className="py-4 font-bold text-slate-800">{item.name}</td>
                      <td className="py-4 text-right">
                        <span className="font-bold text-[#E11D48]">{item.price}</span>
                        <span className={`text-[10px] ml-1 font-bold ${
                          item.trend === 'up' ? 'text-[#EF4444]' : 
                          item.trend === 'down' ? 'text-blue-500' : 'text-slate-400'
                        }`}>
                          {item.trend === 'up' && '▲'}
                          {item.trend === 'down' && '▼'}
                          {item.trend === 'stable' && '-'}
                        </span>
                      </td>
                    </tr>
                  ))}
                  {prices.length === 0 && (
                    <tr>
                      <td colSpan={2} className="py-10 text-center text-slate-400 text-sm">
                        등록된 시세 정보가 없습니다.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
              <Link to="/price" className="block text-center mt-6 text-sm font-bold text-[#2563EB] hover:underline">
                전체 시세표 확인하기
              </Link>
            </motion.div>
          </section>
        </div>

        {/* Status Preview */}
        <section className="mt-16 md:mt-24">
          <motion.div {...fadeIn}>
            <div className="flex justify-between items-center mb-6">
              <div className="section-indicator mb-0">최근 매입 현황</div>
              <Link to="/status" className="text-xs font-bold text-[#2563EB] hover:underline flex items-center gap-1">
                더보기 <ChevronRight size={14} />
              </Link>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {statuses.map((status) => (
                <div key={status.id} className="professional-card p-6 flex items-center gap-5">
                  <div className="w-16 h-16 bg-slate-100 rounded-xl flex items-center justify-center text-[#2563EB] shrink-0">
                    <TrendingUp size={20} />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-800 mb-1">{status.title}</h3>
                    <div className="flex items-center gap-2 text-xs text-slate-400">
                      <MapPin size={12} />
                      <span>{status.location}</span>
                    </div>
                  </div>
                </div>
              ))}
              {statuses.length === 0 && (
                <div className="col-span-full text-center py-10 text-slate-400 text-sm">
                  최근 매입 현황이 없습니다.
                </div>
              )}
            </div>
          </motion.div>
        </section>
      </div>
    </main>
  );
}
