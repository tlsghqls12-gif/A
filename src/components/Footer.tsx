import { PHONE_NUMBER } from "./Navbar";

export default function Footer() {
  return (
    <footer className="bg-[#0F172A] text-[#94A3B8] py-10 md:py-12 mt-auto">
      <div className="container max-w-[960px] mx-auto px-5">
        <div className="flex flex-col md:flex-row justify-between items-center md:items-start gap-8">
          <div className="text-center md:text-left">
            <h4 className="text-white text-lg font-bold mb-3">골든스테이트 (태리자원)</h4>
            <p className="text-sm leading-relaxed">
              사업장: 경남 김해시 전하로123번길 6-19<br />
              © 2026 Golden State. All rights reserved.
            </p>
          </div>
          <div className="text-center md:text-right">
            <p className="text-[11px] mb-1 uppercase tracking-wider">대표 직통 번호</p>
            <a 
              href={`tel:${PHONE_NUMBER}`} 
              className="text-2xl md:text-3xl font-extrabold text-[#F59E0B] hover:underline"
            >
              {PHONE_NUMBER}
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
