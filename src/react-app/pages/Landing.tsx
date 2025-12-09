import { useState, useEffect } from "react";
import { Clock, TrendingUp, BarChart3, Sparkles, X, Play } from "lucide-react";
import { useAuth } from "@getmocha/users-service/react";
import { useNavigate } from "react-router";

export default function LandingPage() {
  const navigate = useNavigate();
  const { user, isPending, redirectToLogin } = useAuth();
  const [showDemo, setShowDemo] = useState(false);
  const [authTimeout, setAuthTimeout] = useState(false);

  // Force show landing page after 2 seconds if auth is still pending
  useEffect(() => {
    const timer = setTimeout(() => {
      setAuthTimeout(true);
    }, 2000);
    return () => clearTimeout(timer);
  }, []);

  // Redirect to dashboard if user is authenticated
  useEffect(() => {
    if (user) {
      navigate("/dashboard");
    }
  }, [user, navigate]);

  const handleSignIn = () => {
    redirectToLogin();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-950 via-violet-900 to-fuchsia-950 overflow-hidden relative">
      {/* Animated background blobs */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-10 w-96 h-96 bg-primary-500/30 rounded-full mix-blend-multiply filter blur-3xl opacity-70 animate-blob"></div>
        <div className="absolute top-40 right-20 w-96 h-96 bg-accent-500/30 rounded-full mix-blend-multiply filter blur-3xl opacity-70 animate-blob-slow [animation-delay:2s]"></div>
        <div className="absolute bottom-20 left-1/2 w-96 h-96 bg-purple-400/30 rounded-full mix-blend-multiply filter blur-3xl opacity-70 animate-blob [animation-delay:4s]"></div>
      </div>

      {/* Content */}
      <div className="relative z-10">
        {/* Header */}
        <header className="animate-fade-in-down">
          <div className="container mx-auto px-6 py-8">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="bg-gradient-to-br from-primary-400 to-accent-500 p-2.5 rounded-xl shadow-lg animate-float">
                  <Clock className="w-7 h-7 text-white" />
                </div>
                <span className="text-3xl font-bold bg-gradient-to-r from-primary-200 to-accent-200 bg-clip-text text-transparent">
                  TimeFlow
                </span>
              </div>
              <button
                onClick={handleSignIn}
                className="bg-white/10 backdrop-blur-sm hover:bg-white/20 text-white px-6 py-2.5 rounded-xl font-semibold transition-all duration-300 border border-white/20 hover:border-white/40 hover:scale-105 hover:shadow-lg hover:shadow-primary-500/50"
              >
                Sign In
              </button>
            </div>
          </div>
        </header>

        {/* Hero Section */}
        <section className="container mx-auto px-6 py-20 md:py-32">
          <div className="max-w-5xl mx-auto text-center">
            <div className="inline-flex items-center space-x-2 bg-white/10 backdrop-blur-sm px-4 py-2 rounded-full mb-8 border border-white/20 animate-fade-in-up">
              <Sparkles className="w-4 h-4 text-accent-300 animate-pulse" />
              <span className="text-sm text-purple-100">AI-Powered Time Tracking</span>
            </div>
            
            <h1 className="text-5xl md:text-7xl font-bold mb-6 animate-fade-in-up">
              <span className="bg-gradient-to-r from-white via-purple-100 to-accent-200 bg-clip-text text-transparent">
                Master Your Time,
              </span>
              <br />
              <span className="bg-gradient-to-r from-primary-200 via-accent-300 to-fuchsia-300 bg-clip-text text-transparent">
                Amplify Your Life
              </span>
            </h1>
            
            <p className="text-xl md:text-2xl text-purple-100 mb-12 max-w-3xl mx-auto leading-relaxed animate-fade-in-up">
              Track every moment of your day with precision. Gain insights into your productivity patterns and make data-driven decisions to optimize your time.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center animate-fade-in-up">
              <button
                onClick={handleSignIn}
                className="bg-gradient-to-r from-primary-500 to-accent-500 hover:from-primary-600 hover:to-accent-600 text-white px-10 py-4 rounded-xl font-bold text-lg transition-all duration-300 shadow-2xl hover:shadow-primary-500/50 hover:scale-105 hover:-translate-y-1 flex items-center space-x-2 group"
              >
                <span>Get Started Free</span>
                <TrendingUp className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </button>
              <button 
                onClick={() => setShowDemo(true)}
                className="bg-white/10 backdrop-blur-sm hover:bg-white/20 text-white px-10 py-4 rounded-xl font-bold text-lg transition-all duration-300 border border-white/30 hover:border-white/50 hover:scale-105 flex items-center space-x-2 group"
              >
                <Play className="w-5 h-5 group-hover:scale-110 transition-transform" />
                <span>Watch Demo</span>
              </button>
            </div>
          </div>
        </section>

        {/* Features */}
        <section className="container mx-auto px-6 py-20">
          <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
            <div className="group bg-white/5 backdrop-blur-lg p-8 rounded-2xl border border-white/10 hover:border-primary-400/50 transition-all duration-500 hover:scale-105 hover:shadow-2xl hover:shadow-primary-500/30 animate-fade-in-up">
              <div className="bg-gradient-to-br from-primary-400/20 to-accent-500/20 p-4 rounded-xl w-fit mb-6 group-hover:scale-110 transition-transform duration-300 animate-pulse-glow">
                <Clock className="w-8 h-8 text-primary-300" />
              </div>
              <h3 className="text-2xl font-bold text-white mb-3">Daily Tracking</h3>
              <p className="text-purple-200 leading-relaxed">
                Log activities throughout your day with smart categorization and instant duration calculation
              </p>
            </div>

            <div className="group bg-white/5 backdrop-blur-lg p-8 rounded-2xl border border-white/10 hover:border-accent-400/50 transition-all duration-500 hover:scale-105 hover:shadow-2xl hover:shadow-accent-500/30 animate-fade-in-up">
              <div className="bg-gradient-to-br from-accent-400/20 to-fuchsia-500/20 p-4 rounded-xl w-fit mb-6 group-hover:scale-110 transition-transform duration-300 animate-pulse-glow">
                <BarChart3 className="w-8 h-8 text-accent-300" />
              </div>
              <h3 className="text-2xl font-bold text-white mb-3">Analytics</h3>
              <p className="text-purple-200 leading-relaxed">
                Visualize your time distribution with beautiful charts and gain actionable insights
              </p>
            </div>

            <div className="group bg-white/5 backdrop-blur-lg p-8 rounded-2xl border border-white/10 hover:border-fuchsia-400/50 transition-all duration-500 hover:scale-105 hover:shadow-2xl hover:shadow-fuchsia-500/30 animate-fade-in-up">
              <div className="bg-gradient-to-br from-fuchsia-400/20 to-pink-500/20 p-4 rounded-xl w-fit mb-6 group-hover:scale-110 transition-transform duration-300 animate-pulse-glow">
                <TrendingUp className="w-8 h-8 text-fuchsia-300" />
              </div>
              <h3 className="text-2xl font-bold text-white mb-3">Smart Limits</h3>
              <p className="text-purple-200 leading-relaxed">
                Stay within your 1440 daily minutes with real-time validation and helpful warnings
              </p>
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="container mx-auto px-6 py-20">
          <div className="bg-gradient-to-r from-primary-500/20 to-accent-500/20 backdrop-blur-lg rounded-3xl p-12 md:p-16 border border-white/20 max-w-4xl mx-auto text-center shadow-2xl hover:shadow-primary-500/30 transition-all duration-500 animate-scale-in">
            <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">
              Ready to Transform Your Productivity?
            </h2>
            <p className="text-xl text-purple-100 mb-8 max-w-2xl mx-auto">
              Join thousands of users who've mastered their time with TimeFlow
            </p>
            <button
              onClick={handleSignIn}
              className="bg-gradient-to-r from-white to-purple-100 hover:from-purple-50 hover:to-white text-primary-700 px-12 py-5 rounded-xl font-bold text-xl transition-all duration-300 shadow-2xl hover:shadow-white/50 hover:scale-110 hover:-translate-y-2 animate-bounce-subtle"
            >
              Start Tracking Now
            </button>
          </div>
        </section>

        {/* Footer */}
        <footer className="container mx-auto px-6 py-8 mt-20 border-t border-white/10">
          <div className="text-center text-purple-200">
            <p>© 2024 TimeFlow. Built with precision and care.</p>
          </div>
        </footer>
      </div>

      {/* Demo Video Modal */}
      {showDemo && (
        <div 
          className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in"
          onClick={() => setShowDemo(false)}
        >
          <div 
            className="bg-gradient-to-br from-purple-900 to-violet-900 rounded-2xl max-w-4xl w-full border border-white/20 shadow-2xl animate-scale-in"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-6 border-b border-white/10 flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="bg-gradient-to-br from-primary-400 to-accent-500 p-2 rounded-lg">
                  <Play className="w-5 h-5 text-white" />
                </div>
                <h3 className="text-2xl font-bold text-white">TimeFlow Demo</h3>
              </div>
              <button
                onClick={() => setShowDemo(false)}
                className="p-2 hover:bg-white/10 rounded-lg transition-all duration-300 group"
              >
                <X className="w-6 h-6 text-purple-200 group-hover:text-white group-hover:rotate-90 transition-all" />
              </button>
            </div>
            <div className="p-6">
              <div className="aspect-video bg-black/40 rounded-xl overflow-hidden border border-white/10 relative group">
                <video 
                  className="w-full h-full"
                  controls
                  autoPlay
                  poster="https://images.unsplash.com/photo-1484480974693-6ca0a78fb36b?w=1200&h=675&fit=crop"
                >
                  <source src="https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4" type="video/mp4" />
                  Your browser does not support the video tag.
                </video>
                <div className="absolute inset-0 bg-gradient-to-t from-purple-900/50 to-transparent pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              </div>
              <div className="mt-6 space-y-4">
                <h4 className="text-lg font-semibold text-white">What you'll learn:</h4>
                <ul className="space-y-2 text-purple-100">
                  <li className="flex items-start space-x-3">
                    <div className="w-1.5 h-1.5 rounded-full bg-primary-400 mt-2 animate-pulse"></div>
                    <span>How to track your daily activities with precision</span>
                  </li>
                  <li className="flex items-start space-x-3">
                    <div className="w-1.5 h-1.5 rounded-full bg-accent-400 mt-2 animate-pulse [animation-delay:200ms]"></div>
                    <span>Understanding the analytics dashboard and insights</span>
                  </li>
                  <li className="flex items-start space-x-3">
                    <div className="w-1.5 h-1.5 rounded-full bg-fuchsia-400 mt-2 animate-pulse [animation-delay:400ms]"></div>
                    <span>Managing your 1440-minute daily limit effectively</span>
                  </li>
                </ul>
                <button
                  onClick={handleSignIn}
                  className="w-full bg-gradient-to-r from-primary-500 to-accent-500 hover:from-primary-600 hover:to-accent-600 text-white px-6 py-3 rounded-xl font-semibold transition-all duration-300 shadow-lg hover:shadow-primary-500/50 hover:scale-105 mt-4"
                >
                  Start Using TimeFlow
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
