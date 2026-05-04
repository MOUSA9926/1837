import { motion } from "motion/react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, Image as ImageIcon, Calendar, Map, Info, Swords, LogOut } from "lucide-react";
import { BackgroundTheme } from "../components/BackgroundTheme";
import { useEffect, useState } from "react";
import { collection, onSnapshot, query, orderBy } from "firebase/firestore";
import { auth, db } from "../firebase";
import { onAuthStateChanged, signOut } from "firebase/auth";

type DashboardItem = {
  id: string;
  title: string;
  isNew?: boolean;
  image?: string;
  link?: string;
};

type Category = {
  id: string;
  title: string;
  icon: any;
  color: string;
  hoverBorder: string;
  hoverText: string;
  borderColor: string;
  items: DashboardItem[];
};

export default function Dashboard() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<any>(null);

  const [categories, setCategories] = useState<Category[]>([
    { id: "events", title: "الفعاليات", icon: Calendar, color: "orange", hoverBorder: "hover:border-orange-500/40", hoverText: "group-hover:text-orange-400", borderColor: "border-orange-500", items: [] },
    { id: "plans", title: "الخطط", icon: Map, color: "cyan", hoverBorder: "hover:border-cyan-500/40", hoverText: "group-hover:text-cyan-400", borderColor: "border-cyan-500", items: [] },
    { id: "info", title: "معلومات", icon: Info, color: "white", hoverBorder: "hover:border-white/40", hoverText: "group-hover:text-white", borderColor: "border-white", items: [] },
    { id: "heroes", title: "الابطال", icon: Swords, color: "red", hoverBorder: "hover:border-red-500/40", hoverText: "group-hover:text-red-400", borderColor: "border-red-500", items: [] },
  ]);

  useEffect(() => {
    const unsubscribeAuth = onAuthStateChanged(auth, (currentUser) => {
      if (currentUser) {
        setUser(currentUser);
      } else {
        // Uncomment to enforce login
        // navigate("/");
      }
      setLoading(false);
    });

    // Listen to Firebase Collections based on category IDs
    const unsubscribers = categories.map((cat, index) => {
      const q = query(collection(db, cat.id));
      return onSnapshot(q, (snapshot) => {
        const fetchedItems = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        })) as DashboardItem[];

        setCategories(prev => {
          const updated = [...prev];
          updated[index] = { ...updated[index], items: fetchedItems };
          return updated;
        });
      }, (error) => {
        console.error(`Error fetching ${cat.id}:`, error);
      });
    });

    return () => {
      unsubscribeAuth();
      unsubscribers.forEach(unsub => unsub());
    };
  }, []);

  const handleLogout = async () => {
    await signOut(auth);
    navigate("/");
  };

  if (loading) {
    return (
      <BackgroundTheme>
        <div className="flex items-center justify-center min-h-screen">
          <div className="w-12 h-12 border-4 border-cyan-500 border-t-transparent rounded-full animate-spin"></div>
        </div>
      </BackgroundTheme>
    );
  }

  return (
    <BackgroundTheme>
      <div className="pt-8 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto pb-24">
        <motion.div
           initial={{ opacity: 0, x: 20 }}
           animate={{ opacity: 1, x: 0 }}
           transition={{ duration: 0.5 }}
           className="flex items-center justify-between mb-8 sm:mb-12"
        >
          <Link to="/" className="inline-flex items-center gap-2 text-gray-400 hover:text-white transition-colors">
            <ArrowRight className="w-5 h-5" />
            <span className="font-semibold text-lg">العودة للرئيسية</span>
          </Link>
          
          {user && (
            <button onClick={handleLogout} className="inline-flex items-center gap-2 text-red-400 hover:text-red-300 transition-colors">
              <span className="font-semibold">تسجيل الخروج</span>
              <LogOut className="w-5 h-5" />
            </button>
          )}
        </motion.div>

        <motion.div
           initial={{ opacity: 0, y: 20 }}
           animate={{ opacity: 1, y: 0 }}
           transition={{ duration: 0.6 }}
           className="mb-12 text-center relative"
        >
          <h1 className="text-3xl md:text-5xl font-black text-white drop-shadow-md mb-3 bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 via-white to-orange-400 leading-tight">
            بوابة التحالف
          </h1>
          <p className="text-gray-400 text-base md:text-xl max-w-2xl mx-auto">
            مساحة مخصصة للاستراتيجيات، الفعاليات المجدولة، وبطاقات الأبطال.
          </p>
        </motion.div>

        <div className="space-y-8 sm:space-y-10">
          {categories.map((category, idx) => (
            <motion.div
              key={category.id}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 + idx * 0.1 }}
              className="relative w-full"
            >
              <div className="flex items-center gap-3 mb-4 px-2">
                <category.icon className={`w-6 h-6 sm:w-8 sm:h-8 ${category.hoverText.replace('group-', '')}`} />
                <h2 className={`text-xl sm:text-2xl font-bold text-white drop-shadow-sm border-r-4 ${category.borderColor} pr-4`}>
                  {category.title}
                </h2>
              </div>
              
              {/* Horizontal Slider Area */}
              <div className="flex overflow-x-auto gap-4 pb-4 snap-x snap-mandatory hide-scrollbar scroll-smooth px-2 -mx-2 sm:px-0 sm:mx-0">
                {category.items.length === 0 ? (
                  <div className="w-full text-center py-10 opacity-50 text-gray-400 font-mono text-sm border border-dashed border-white/20 rounded-2xl mx-2">
                    لا توجد بيانات حالياً في قسم {category.title}
                  </div>
                ) : category.items.map((item) => (
                  <div 
                    key={`${category.id}-${item.id}`} 
                    className={`w-[220px] sm:w-[260px] shrink-0 snap-center bg-black/40 backdrop-blur-md border border-white/10 ${category.hoverBorder} rounded-2xl p-4 transition-all duration-300 group`}
                  >
                    <div className="flex items-center justify-between mb-3">
                      <h3 className={`font-bold text-gray-200 text-sm sm:text-base ${category.hoverText} transition-colors line-clamp-1`}>
                        {item.title}
                      </h3>
                      {item.isNew && <span className="text-xs bg-white/10 px-2 py-1 rounded-full text-gray-400">جديد</span>}
                    </div>
                    
                    {/* Image Area */}
                    <div className={`w-full aspect-video bg-white/5 border border-white/10 ${item.image ? 'border-solid' : 'border-dashed'} rounded-xl flex flex-col items-center justify-center text-gray-500 transition-all duration-300 overflow-hidden relative group-hover:bg-white/10 ${category.hoverBorder}`}>
                       {item.image ? (
                         <img src={item.image} alt={item.title} className="absolute inset-0 w-full h-full object-cover" />
                       ) : (
                         <>
                           <ImageIcon className="w-8 h-8 mb-2 opacity-40 group-hover:scale-110 transition-transform duration-300" />
                           <span className="text-xs sm:text-sm font-medium px-2 text-center">صورة البطاقة</span>
                         </>
                       )}
                    </div>
                  </div>
                ))}
                
                {/* Visual padding at the end of the slider */}
                <div className="w-4 shrink-0 sm:hidden"></div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </BackgroundTheme>
  );
}
