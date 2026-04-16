import { Link } from "react-router-dom";
import { Phone, LogIn, LogOut, User as UserIcon } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export const PHONE_NUMBER = "010-5555-2620";

export default function Navbar() {
  const { user, isAdmin, login, logout } = useAuth();

  return (
    <nav className="bg-white border-b border-slate-200 h-[70px] sticky top-0 z-50 flex items-center">
      <div className="container max-w-[960px] mx-auto px-5 flex justify-between items-center w-full">
        <Link to="/" className="flex items-baseline gap-2">
          <span className="text-[22px] font-extrabold text-[#1E3A8A] tracking-tighter">GOLDEN STATE</span>
          <span className="text-sm font-medium text-[#64748B] hidden sm:inline">골든스테이트</span>
        </Link>
        <div className="hidden md:flex space-x-8 font-semibold text-slate-600">
          <Link to="/about" className="hover:text-[#2563EB] transition-colors">회사소개</Link>
          <Link to="/price" className="hover:text-[#2563EB] transition-colors">시세정보</Link>
          <Link to="/items" className="hover:text-[#2563EB] transition-colors">매입품목</Link>
          <Link to="/status" className="hover:text-[#2563EB] transition-colors">매입현황</Link>
          <Link to="/contact" className="hover:text-[#2563EB] transition-colors">문의하기</Link>
        </div>
        <div className="flex items-center gap-4">
          <div className="hidden sm:flex items-center gap-2 text-[#2563EB] font-bold text-lg mr-2">
            <a href={`tel:${PHONE_NUMBER}`} className="hover:underline">{PHONE_NUMBER}</a>
          </div>
          {user ? (
            <div className="flex items-center gap-3">
              {isAdmin && (
                <Link 
                  to="/admin" 
                  className="text-[10px] bg-blue-100 text-blue-600 px-2 py-0.5 rounded-full font-bold hover:bg-blue-200 transition-colors"
                >
                  ADMIN
                </Link>
              )}
              <button 
                onClick={logout}
                className="text-slate-400 hover:text-slate-600 transition-colors"
                title="로그아웃"
              >
                <LogOut size={20} />
              </button>
            </div>
          ) : (
            <button 
              onClick={login}
              className="text-slate-400 hover:text-[#2563EB] transition-colors"
              title="관리자 로그인"
            >
              <LogIn size={20} />
            </button>
          )}
        </div>
      </div>
    </nav>
  );
}
