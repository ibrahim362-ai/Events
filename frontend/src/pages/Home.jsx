import { Link } from 'react-router-dom';
import { useEffect, useState } from 'react';
import AnimatedBackground from '../components/AnimatedBackground';

const Home = () => {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    setIsVisible(true);
  }, []);

  const features = [
    {
      icon: '🎫',
      title: 'Easy Ticket Management',
      description: 'Create multiple ticket types with dynamic pricing and quantity control',
      delay: '0.1s'
    }, 
    {
      icon: '📊',
      title: 'Real-Time Analytics',
      description: 'Track sales, revenue, and performance with interactive charts',
      delay: '0.2s'
    },
    {
      icon: '🔒',
      title: 'Secure QR Codes',
      description: 'Every ticket gets a unique QR code with SHA-256 encryption',
      delay: '0.3s'
    },
    {
      icon: '💳',
      title: 'Seamless Checkout',
      description: 'Multi-step checkout process with cart functionality',
      delay: '0.4s'
    },
    {
      icon: '📧',
      title: 'Email Verification',
      description: 'Secure OTP-based authentication for all users',
      delay: '0.5s'
    },
    {
      icon: '🎨',
      title: 'Beautiful Design',
      description: 'Modern, responsive interface with smooth animations',
      delay: '0.6s'
    }
  ];

  const stats = [
    { number: '10K+', label: 'Events Created', icon: '🎉' },
    { number: '50K+', label: 'Tickets Sold', icon: '🎫' },
    { number: '5K+', label: 'Happy Users', icon: '😊' },
    { number: '99.9%', label: 'Uptime', icon: '⚡' }
  ];

  const steps = [
    {
      number: '01',
      title: 'Create Your Event',
      description: 'Set up your event with all the details, images, and ticket types',
      icon: '✨'
    },
    {
      number: '02',
      title: 'Manage Tickets',
      description: 'Configure pricing, quantities, and sale deadlines for each ticket type',
      icon: '🎯'
    },
    {
      number: '03',
      title: 'Track Performance',
      description: 'Monitor sales with real-time analytics and detailed reports',
      icon: '📈'
    },
    {
      number: '04',
      title: 'Sell & Celebrate',
      description: 'Watch your tickets sell and manage everything from one dashboard',
      icon: '🚀'
    }
  ];

  return (
    <div className="relative overflow-hidden">
      <AnimatedBackground />
      
      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center justify-center px-4 py-20">
        <div className="max-w-7xl mx-auto text-center">
          <div className={`transition-all duration-1000 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}>
            <div className="inline-block mb-6">
              <span className="px-6 py-2 bg-gradient-to-r from-orange-500 to-red-500 text-white rounded-full text-sm font-semibold shadow-lg animate-pulse">
                🎉 Welcome to the Future of Event Management
              </span>
            </div>
            
            <h1 className="text-6xl md:text-8xl font-black mb-6 leading-tight">
              <span className="gradient-text">Create.</span>
              <br />
              <span className="text-gray-900">Manage.</span>
              <br />
              <span className="gradient-text">Celebrate.</span>
            </h1>
            
            <p className="text-xl md:text-2xl text-gray-600 mb-12 max-w-3xl mx-auto leading-relaxed">
              The all-in-one platform for event organizers. Create stunning events, 
              sell tickets with QR codes, and track everything in real-time.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-6 justify-center items-center">
              <Link 
                to="/events/create"
                className="group relative px-10 py-5 bg-gradient-to-r from-orange-500 to-red-500 text-white rounded-2xl font-bold text-lg shadow-2xl hover:shadow-orange-500/50 transition-all duration-300 hover:scale-105 overflow-hidden"
              >
                <span className="relative z-10">Create Your Event</span>
                <div className="absolute inset-0 bg-gradient-to-r from-red-500 to-orange-500 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              </Link>
              
              <Link 
                to="/events"
                className="px-10 py-5 bg-white text-gray-900 rounded-2xl font-bold text-lg shadow-xl hover:shadow-2xl transition-all duration-300 hover:scale-105 border-2 border-gray-200 hover:border-orange-500"
              >
                Browse Events
              </Link>
            </div>
          </div>

          {/* Floating Elements */}
          <div className="absolute top-20 left-10 w-20 h-20 bg-orange-400/20 rounded-full blur-xl animate-float" />
          <div className="absolute bottom-20 right-10 w-32 h-32 bg-red-400/20 rounded-full blur-xl animate-float" style={{ animationDelay: '1s' }} />
        </div>
      </section>

      {/* Stats Section */}
      <section className="relative py-20 px-4 bg-gradient-to-r from-orange-500 to-red-500">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
              <div 
                key={index}
                className="text-center animate-fade-in-up"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <div className="text-5xl mb-3">{stat.icon}</div>
                <div className="text-4xl md:text-5xl font-black text-white mb-2">{stat.number}</div>
                <div className="text-orange-100 font-medium">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="relative py-32 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-20">
            <h2 className="text-5xl md:text-6xl font-black mb-6">
              Everything You Need,
              <span className="gradient-text"> All in One Place</span>
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Powerful features designed to make event management effortless and enjoyable
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <div
                key={index}
                className="group p-8 bg-white rounded-3xl shadow-lg hover:shadow-2xl transition-all duration-500 hover:-translate-y-3 border border-gray-100 hover:border-orange-500 animate-fade-in-up"
                style={{ animationDelay: feature.delay }}
              >
                <div className="text-6xl mb-6 transform group-hover:scale-110 group-hover:rotate-6 transition-transform duration-300">
                  {feature.icon}
                </div>
                <h3 className="text-2xl font-bold mb-4 text-gray-900 group-hover:text-orange-500 transition-colors">
                  {feature.title}
                </h3>
                <p className="text-gray-600 leading-relaxed">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="relative py-32 px-4 bg-gradient-to-br from-gray-50 to-orange-50">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-20">
            <h2 className="text-5xl md:text-6xl font-black mb-6">
              How It <span className="gradient-text">Works</span>
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Get started in minutes with our simple four-step process
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {steps.map((step, index) => (
              <div
                key={index}
                className="relative animate-fade-in-up"
                style={{ animationDelay: `${index * 0.15}s` }}
              >
                <div className="bg-white p-8 rounded-3xl shadow-xl hover:shadow-2xl transition-all duration-300 hover:-translate-y-2 border-2 border-transparent hover:border-orange-500">
                  <div className="text-7xl mb-6 opacity-10 font-black text-orange-500">
                    {step.number}
                  </div>
                  <div className="text-5xl mb-6">{step.icon}</div>
                  <h3 className="text-2xl font-bold mb-4 text-gray-900">
                    {step.title}
                  </h3>
                  <p className="text-gray-600 leading-relaxed">
                    {step.description}
                  </p>
                </div>
                
                {index < steps.length - 1 && (
                  <div className="hidden lg:block absolute top-1/2 -right-4 w-8 h-0.5 bg-gradient-to-r from-orange-500 to-red-500" />
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="relative py-32 px-4">
        <div className="max-w-5xl mx-auto text-center">
          <div className="bg-gradient-to-r from-orange-500 to-red-500 rounded-[3rem] p-16 shadow-2xl relative overflow-hidden">
            <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmZmZmYiIGZpbGwtb3BhY2l0eT0iMC4xIj48cGF0aCBkPSJNMzYgMzRjMC0yLjIxLTEuNzktNC00LTRzLTQgMS43OS00IDQgMS43OSA0IDQgNCA0LTEuNzkgNC00em0wLTEwYzAtMi4yMS0xLjc5LTQtNC00cy00IDEuNzktNCA0IDEuNzkgNCA0IDQgNC0xLjc5IDQtNHptMC0xMGMwLTIuMjEtMS43OS00LTQtNHMtNCAxLjc5LTQgNCAxLjc5IDQgNCA0IDQtMS43OSA0LTR6Ii8+PC9nPjwvZz48L3N2Zz4=')] opacity-20" />
            
            <div className="relative z-10">
              <h2 className="text-5xl md:text-6xl font-black text-white mb-6">
                Ready to Get Started?
              </h2>
              <p className="text-xl text-orange-100 mb-10 max-w-2xl mx-auto">
                Join thousands of event organizers who trust our platform to manage their events
              </p>
              
              <div className="flex flex-col sm:flex-row gap-6 justify-center">
                <Link 
                  to="/signup"
                  className="px-10 py-5 bg-white text-orange-500 rounded-2xl font-bold text-lg shadow-xl hover:shadow-2xl transition-all duration-300 hover:scale-105"
                >
                  Sign Up Free
                </Link>
                <Link 
                  to="/events"
                  className="px-10 py-5 bg-transparent text-white rounded-2xl font-bold text-lg border-2 border-white hover:bg-white hover:text-orange-500 transition-all duration-300 hover:scale-105"
                >
                  Explore Events
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Grid Section */}
      <section className="relative py-32 px-4 bg-gray-900 text-white">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-20">
            <h2 className="text-5xl md:text-6xl font-black mb-6">
              Packed with <span className="text-orange-500">Features</span>
            </h2>
            <p className="text-xl text-gray-400 max-w-2xl mx-auto">
              Everything you need to create, manage, and grow your events
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              { icon: '🎨', title: 'Custom Branding', desc: 'Upload event images and customize your event page' },
              { icon: '💰', title: 'Dynamic Pricing', desc: 'Set different prices for various ticket types' },
              { icon: '⏰', title: 'Sale Deadlines', desc: 'Control when tickets stop selling' },
              { icon: '📱', title: 'Mobile Friendly', desc: 'Perfect experience on all devices' },
              { icon: '🔐', title: 'Secure Payments', desc: 'Safe and encrypted payment processing' },
              { icon: '📈', title: 'Sales Analytics', desc: 'Track performance with detailed charts' },
              { icon: '🎟️', title: 'QR Tickets', desc: 'Unique QR codes for every ticket' },
              { icon: '👥', title: 'User Profiles', desc: 'Manage your events and tickets in one place' },
              { icon: '⚡', title: 'Real-Time Updates', desc: 'Instant notifications and live data' }
            ].map((item, index) => (
              <div
                key={index}
                className="p-6 bg-gray-800 rounded-2xl hover:bg-gray-750 transition-all duration-300 hover:scale-105 border border-gray-700 hover:border-orange-500 animate-fade-in-up"
                style={{ animationDelay: `${index * 0.05}s` }}
              >
                <div className="text-4xl mb-4">{item.icon}</div>
                <h3 className="text-xl font-bold mb-2">{item.title}</h3>
                <p className="text-gray-400 text-sm">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
