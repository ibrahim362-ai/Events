import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useState, useEffect } from 'react';
import { 
  HiHome, 
  HiCalendar, 
  HiTicket, 
  HiUser, 
  HiViewGrid, 
  HiPlusCircle, 
  HiLogout,
  HiMenu,
  HiX,
  HiChevronDown
} from 'react-icons/hi';
import { IoSparkles } from 'react-icons/io5';

function Navbar() {
  const location = useLocation();
  const { user, isAuthenticated, logout } = useAuth();
  const [showDropdown, setShowDropdown] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [visible, setVisible] = useState(true);
  const [lastScrollY, setLastScrollY] = useState(0);
  
  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      
      // Set scrolled state for styling
      setScrolled(currentScrollY > 20);
      
      // Close mobile menu when scrolling
      if (mobileMenuOpen) {
        setMobileMenuOpen(false);
      }
      
      // Show navbar when scrolling up, hide when scrolling down
      if (currentScrollY < lastScrollY || currentScrollY < 100) {
        setVisible(true);
      } else if (currentScrollY > lastScrollY && currentScrollY > 100) {
        setVisible(false);
        setShowDropdown(false); // Close dropdown when hiding
      }
      
      setLastScrollY(currentScrollY);
    };
    
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [lastScrollY, mobileMenuOpen]);

  useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
  }, [mobileMenuOpen]);
  
  const isActive = (path) => location.pathname === path;
  
  const navLinks = [
    { path: '/', label: 'Home', icon: HiHome },
    { path: '/events', label: 'Events', icon: HiCalendar },
  ];

  const userMenuItems = [
    { path: `/${user?.username}`, label: 'My Profile', icon: HiUser },
    { path: '/dashboard', label: 'Dashboard', icon: HiViewGrid },
    { path: '/events/create', label: 'Create Event', icon: HiPlusCircle },
    { path: '/my-tickets', label: 'My Tickets', icon: HiTicket },
  ];
  
  return (
    <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
      visible ? 'translate-y-0' : '-translate-y-full'
    } ${
      scrolled 
        ? 'bg-black/95 backdrop-blur-xl border-b border-primary-500/30 shadow-2xl' 
        : 'bg-black/80 backdrop-blur-md border-b border-primary-500/20'
    }`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16 sm:h-20">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 sm:gap-3 group relative z-10">
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-orange rounded-2xl blur-lg opacity-50 group-hover:opacity-75 transition-opacity duration-300"></div>
              <div className="relative w-10 h-10 sm:w-12 sm:h-12 rounded-2xl bg-gradient-orange flex items-center justify-center transform group-hover:scale-110 group-hover:rotate-6 transition-all duration-300 shadow-orange-lg">
                <IoSparkles className="text-xl sm:text-2xl text-white" />
              </div>
            </div>
            <span className="text-xl sm:text-2xl font-bold text-white">
              Event<span className="text-transparent bg-clip-text bg-gradient-orange">Hub</span>
            </span>
          </Link>
          
          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-2">
            {navLinks.map(({ path, label, icon: Icon }) => (
              <Link 
                key={path}
                to={path} 
                className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-medium transition-all duration-300 ${
                  isActive(path) 
                    ? 'bg-gradient-orange text-white shadow-orange-lg scale-105' 
                    : 'text-gray-300 hover:text-white hover:bg-gray-800/50'
                }`}
              >
                <Icon className="text-lg" />
                <span>{label}</span>
              </Link>
            ))}
            
            {isAuthenticated() ? (
              <div className="relative ml-2">
                <button
                  onClick={() => setShowDropdown(!showDropdown)}
                  className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gray-800/50 text-white hover:bg-gray-800 border border-primary-500/30 hover:border-primary-500/50 transition-all duration-300 hover:shadow-orange-lg"
                >
                  <div className="relative">
                    <div className="absolute inset-0 bg-gradient-orange rounded-lg blur opacity-50"></div>
                    <div className="relative w-8 h-8 rounded-lg bg-gradient-orange flex items-center justify-center text-sm font-bold text-white">
                      {user?.fullName?.charAt(0).toUpperCase()}
                    </div>
                  </div>
                  <span className="font-medium text-white max-w-[120px] truncate">{user?.fullName}</span>
                  <HiChevronDown className={`text-lg text-primary-400 transition-transform duration-300 ${showDropdown ? 'rotate-180' : ''}`} />
                </button>
                
                {showDropdown && (
                  <>
                    <div 
                      className="fixed inset-0 z-10" 
                      onClick={() => setShowDropdown(false)}
                    ></div>
                    <div className="absolute right-0 mt-2 w-64 bg-gray-900/95 backdrop-blur-xl rounded-xl shadow-2xl border border-primary-500/30 overflow-hidden z-20 animate-scale-in">
                      {userMenuItems.map(({ path, label, icon: Icon }) => (
                        <Link
                          key={path}
                          to={path}
                          onClick={() => setShowDropdown(false)}
                          className="flex items-center gap-3 px-5 py-3.5 text-gray-300 hover:bg-gradient-orange hover:text-white transition-all duration-300 font-medium group"
                        >
                          <Icon className="text-xl group-hover:scale-110 transition-transform duration-300" />
                          <span>{label}</span>
                        </Link>
                      ))}
                      <div className="border-t border-primary-500/30"></div>
                      <button
                        onClick={() => {
                          setShowDropdown(false);
                          logout();
                        }}
                        className="w-full flex items-center gap-3 px-5 py-3.5 text-red-400 hover:bg-red-900/30 hover:text-red-300 transition-all duration-300 font-medium group"
                      >
                        <HiLogout className="text-xl group-hover:scale-110 transition-transform duration-300" />
                        <span>Sign Out</span>
                      </button>
                    </div>
                  </>
                )}
              </div>
            ) : (
              <Link 
                to="/signin" 
                className="ml-2 flex items-center gap-2 px-6 py-2.5 rounded-xl bg-gradient-orange text-white font-semibold hover:shadow-orange-lg transition-all duration-300 hover:scale-105"
              >
                <HiUser className="text-lg" />
                <span>Sign In</span>
              </Link>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 rounded-xl text-white hover:bg-gray-800/50 transition-all duration-300"
          >
            {mobileMenuOpen ? (
              <HiX className="text-2xl" />
            ) : (
              <HiMenu className="text-2xl" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      <div className={`md:hidden fixed inset-0 top-16 sm:top-20 bg-black/98 backdrop-blur-xl transition-all duration-300 ${
        mobileMenuOpen ? 'opacity-100 visible' : 'opacity-0 invisible'
      }`}>
        <div className="flex flex-col h-full overflow-y-auto">
          <div className="flex-1 px-4 py-6 space-y-2">
            {navLinks.map(({ path, label, icon: Icon }) => (
              <Link 
                key={path}
                to={path}
                onClick={() => setMobileMenuOpen(false)}
                className={`flex items-center gap-3 px-5 py-4 rounded-xl font-medium transition-all duration-300 ${
                  isActive(path) 
                    ? 'bg-gradient-orange text-white shadow-orange-lg' 
                    : 'text-gray-300 hover:text-white hover:bg-gray-800/50'
                }`}
              >
                <Icon className="text-xl" />
                <span>{label}</span>
              </Link>
            ))}

            {isAuthenticated() ? (
              <>
                <div className="pt-4 pb-2 px-2">
                  <div className="flex items-center gap-3 px-3 py-2">
                    <div className="w-10 h-10 rounded-lg bg-gradient-orange flex items-center justify-center text-sm font-bold text-white shadow-orange-lg">
                      {user?.fullName?.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <p className="font-semibold text-white">{user?.fullName}</p>
                      <p className="text-sm text-gray-400">@{user?.username}</p>
                    </div>
                  </div>
                </div>
                
                <div className="border-t border-primary-500/30 pt-2 space-y-2">
                  {userMenuItems.map(({ path, label, icon: Icon }) => (
                    <Link
                      key={path}
                      to={path}
                      onClick={() => setMobileMenuOpen(false)}
                      className="flex items-center gap-3 px-5 py-4 text-gray-300 hover:bg-gradient-orange hover:text-white rounded-xl transition-all duration-300 font-medium"
                    >
                      <Icon className="text-xl" />
                      <span>{label}</span>
                    </Link>
                  ))}
                </div>

                <div className="border-t border-primary-500/30 pt-2">
                  <button
                    onClick={() => {
                      setMobileMenuOpen(false);
                      logout();
                    }}
                    className="w-full flex items-center gap-3 px-5 py-4 text-red-400 hover:bg-red-900/30 hover:text-red-300 rounded-xl transition-all duration-300 font-medium"
                  >
                    <HiLogout className="text-xl" />
                    <span>Sign Out</span>
                  </button>
                </div>
              </>
            ) : (
              <div className="pt-4 space-y-2">
                <Link 
                  to="/signin"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center justify-center gap-2 px-6 py-4 rounded-xl bg-gradient-orange text-white font-semibold hover:shadow-orange-lg transition-all duration-300"
                >
                  <HiUser className="text-xl" />
                  <span>Sign In</span>
                </Link>
                <Link 
                  to="/signup"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center justify-center gap-2 px-6 py-4 rounded-xl border border-primary-500/50 text-white font-semibold hover:bg-gray-800/50 transition-all duration-300"
                >
                  <HiPlusCircle className="text-xl" />
                  <span>Sign Up</span>
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
