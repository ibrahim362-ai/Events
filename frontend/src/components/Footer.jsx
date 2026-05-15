function Footer() {
  return (
    <footer className="relative bg-gradient-dark border-t border-white/10 mt-auto overflow-hidden">
      {/* Animated Background Elements */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute top-20 left-20 w-64 h-64 bg-primary-500 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-20 right-20 w-64 h-64 bg-purple-500 rounded-full blur-3xl animate-pulse delay-1000"></div>
      </div>

      <div className="relative max-w-7xl mx-auto px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
          <div>
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 rounded-2xl bg-primary-500 flex items-center justify-center shadow-orange">
                <span className="text-2xl">🎉</span>
              </div>
              <span className="text-xl font-bold text-gray-900">
                Event<span className="text-primary-500">Hub</span>
              </span>
            </div>
            <p className="text-gray-600 leading-relaxed">
              Your gateway to unforgettable experiences and amazing events.
            </p>
          </div>
          
          <div>
            <h3 className="font-bold text-gray-900 mb-4 text-lg">Quick Links</h3>
            <ul className="space-y-3 text-gray-600">
              <li><a href="#" className="hover:text-primary-500 transition-colors">About Us</a></li>
              <li><a href="#" className="hover:text-primary-500 transition-colors">Contact</a></li>
              <li><a href="#" className="hover:text-primary-500 transition-colors">Privacy Policy</a></li>
              <li><a href="#" className="hover:text-primary-500 transition-colors">Terms of Service</a></li>
            </ul>
          </div>
          
          <div>
            <h3 className="font-bold text-gray-900 mb-4 text-lg">Connect With Us</h3>
            <div className="flex gap-3">
              <a href="#" className="w-12 h-12 rounded-xl bg-white border border-gray-200 flex items-center justify-center hover:border-primary-500 hover:text-primary-500 transition-all duration-300 shadow-soft">
                <span>𝕏</span>
              </a>
              <a href="#" className="w-12 h-12 rounded-xl bg-white border border-gray-200 flex items-center justify-center hover:border-primary-500 hover:text-primary-500 transition-all duration-300 shadow-soft">
                <span>📘</span>
              </a>
              <a href="#" className="w-12 h-12 rounded-xl bg-white border border-gray-200 flex items-center justify-center hover:border-primary-500 hover:text-primary-500 transition-all duration-300 shadow-soft">
                <span>📷</span>
              </a>
            </div>
          </div>
        </div>
        
        <div className="pt-8 border-t border-gray-200 text-center text-gray-600">
          <p>&copy; {new Date().getFullYear()} EventHub. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
