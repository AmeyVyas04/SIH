"use client"
import { useState, useEffect, useRef } from 'react';
import { FaLeaf, FaSpa, FaHeart, FaUserMd, FaComments, FaTimes, FaPaperPlane, FaClinicMedical, FaCalendarAlt, FaChartLine } from 'react-icons/fa';
import Navbar from './navbar';

const HomePage = () => {
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [messages, setMessages] = useState([
    { text: "Namaste! I'm your AI Ayurvedic assistant. How can I guide you on your wellness journey today?", sender: "bot" }
  ]);
  const [inputMessage, setInputMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isRateLimited, setIsRateLimited] = useState(false);
  const [currentTestimonial, setCurrentTestimonial] = useState(0);
  const messagesEndRef = useRef(null);

  // Handle body scroll when chat opens on mobile
  useEffect(() => {
    if (isChatOpen && window.innerWidth < 640) {
      document.body.classList.add('chat-open');
    } else {
      document.body.classList.remove('chat-open');
    }
    
    return () => {
      document.body.classList.remove('chat-open');
    };
  }, [isChatOpen]);

  const testimonials = [
    { name: "Dr. Priya Sharma", role: "Ayurvedic Practitioner", text: "This platform has revolutionized how I manage my Panchakarma treatments. The automation saves me hours daily.", image: "👩‍⚕️" },
    { name: "Rajesh Kumar", role: "Patient", text: "The personalized treatment tracking helped me achieve better results than ever before. Truly transformative!", image: "🧘‍♂️" },
    { name: "Dr. Anand Patel", role: "Wellness Center Director", text: "Our patient satisfaction increased by 40% after implementing this system. Outstanding results!", image: "👨‍⚕️" }
  ];

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTestimonial((prev) => (prev + 1) % testimonials.length);
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Improved API call with mock responses for quota issues
  const generateGeminiResponse = async (userMessage) => {
    try {
      setIsLoading(true);
      
      const API_KEY = process.env.NEXT_PUBLIC_GEMINI_API_KEY;
      
      // Use mock mode when API quota is exhausted
      const USE_MOCK_MODE = true; // Set to false when your quota resets
      
      if (USE_MOCK_MODE || !API_KEY) {
        // Mock Ayurvedic responses
        await new Promise(resolve => setTimeout(resolve, 800));
        
        const mockResponses = {
          "panchakarma": "Panchakarma is Ayurveda's ultimate detoxification therapy involving five cleansing actions: Vamana, Virechana, Basti, Nasya, and Raktamokshana.",
          "ayurveda": "Ayurveda is a 5,000-year-old holistic healing system focusing on balance between body, mind, and spirit through diet, herbs, and lifestyle.",
          "diet": "Ayurvedic diet emphasizes eating according to your dosha (Vata, Pitta, Kapha). Fresh, seasonal, and properly cooked foods are key.",
          "detox": "Ayurvedic detox involves Panchakarma therapies, herbal formulations, and specific dietary protocols to remove Ama (toxins) from the body.",
          "yoga": "In Ayurveda, yoga complements treatment by balancing doshas, improving circulation, and calming the mind through asanas and pranayama.",
          "default": `Regarding "${userMessage}", Ayurvedic wisdom suggests maintaining daily routines (dinacharya), seasonal living (ritucharya), and mindful eating according to your unique constitution.`
        };
        
        const lowerMessage = userMessage.toLowerCase();
        if (lowerMessage.includes('panchakarma')) {
          return mockResponses.panchakarma;
        } else if (lowerMessage.includes('ayurved')) {
          return mockResponses.ayurveda;
        } else if (lowerMessage.includes('diet') || lowerMessage.includes('food')) {
          return mockResponses.diet;
        } else if (lowerMessage.includes('detox') || lowerMessage.includes('cleanse')) {
          return mockResponses.detox;
        } else if (lowerMessage.includes('yoga') || lowerMessage.includes('exercise')) {
          return mockResponses.yoga;
        } else {
          return mockResponses.default;
        }
      }
      
      // Real API call (when quota is available)
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${API_KEY}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{
              parts: [{ 
                text: `As an Ayurvedic expert, answer briefly in simple language: ${userMessage}. Keep under 2 sentences, no markdown symbols.` 
              }]
            }]
          })
        }
      );
      
      if (!response.ok) {
        const errorText = await response.text();
        console.error("API Error:", response.status, errorText);
        
        if (response.status === 429) {
          return "I'm receiving too many requests right now. Please wait 30-60 seconds before asking another question.";
        }
        
        return "I'm experiencing technical difficulties. Please try again shortly.";
      }
      
      const data = await response.json();
      return data.candidates[0].content.parts[0].text;
      
    } catch (error) {
      console.error("Error calling API:", error);
      return "I apologize for the technical issue. Please try rephrasing your question.";
    } finally {
      setIsLoading(false);
    }
  };

  const handleSendMessage = async () => {
    if (inputMessage.trim() === "" || isLoading || isRateLimited) return;
    
    const userMessage = inputMessage.trim();
    setMessages(prev => [...prev, { text: userMessage, sender: "user" }]);
    setInputMessage("");
    
    try {
      const aiResponse = await generateGeminiResponse(userMessage);
      setMessages(prev => [...prev, { text: aiResponse, sender: "bot" }]);
      
      if (aiResponse.includes("rate limit") || aiResponse.includes("429") || aiResponse.includes("wait")) {
        setIsRateLimited(true);
        setTimeout(() => {
          setIsRateLimited(false);
          setMessages(prev => [...prev, { 
            text: "Rate limit lifted! You can ask another question now.", 
            sender: "bot" 
          }]);
        }, 60000);
      }
    } catch (error) {
      console.error("Error:", error);
      setMessages(prev => [...prev, { 
        text: "Sorry, an unexpected error occurred. Please try again.", 
        sender: "bot" 
      }]);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !isLoading && !isRateLimited) {
      handleSendMessage();
    }
  };

  const therapies = [
    {
      icon: <FaLeaf className="text-4xl text-emerald-600" />,
      title: "Abhyanga",
      description: "Traditional oil massage that promotes relaxation and detoxification"
    },
    {
      icon: <FaSpa className="text-4xl text-emerald-600" />,
      title: "Shirodhara",
      description: "Warm oil poured on forehead to calm the mind and nervous system"
    },
    {
      icon: <FaHeart className="text-4xl text-emerald-600" />,
      title: "Virechana",
      description: "Therapeutic purgation therapy for cleansing the body"
    },
    {
      icon: <FaUserMd className="text-4xl text-emerald-600" />,
      title: "Basti",
      description: "Herbal enema therapy for nourishing and rejuvenating the body"
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-amber-50">
      <Navbar/>
      
      {/* Hero Section - Responsive */}
      <section id="home" className="relative py-12 md:py-20 bg-gradient-to-r from-emerald-700 to-emerald-800 text-white overflow-hidden">
        <div className="absolute inset-0 bg-black/20"></div>
        
        <div className="absolute top-10 left-4 w-20 h-20 md:top-20 md:left-10 md:w-32 md:h-32 bg-amber-400/20 rounded-full blur-xl animate-pulse"></div>
        <div className="absolute bottom-10 right-4 w-32 h-32 md:bottom-20 md:right-10 md:w-48 md:h-48 bg-emerald-400/20 rounded-full blur-xl animate-pulse delay-1000"></div>
        
        <div className="relative container mx-auto px-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 md:gap-12 items-center">
            <div className="space-y-6 md:space-y-8">
              <div className="space-y-4 md:space-y-6">
                <div className="inline-flex items-center bg-white/10 backdrop-blur-sm rounded-full px-3 py-1 md:px-4 md:py-2 text-xs md:text-sm font-medium text-amber-200 border border-white/20">
                  <span className="w-1.5 h-1.5 md:w-2 md:h-2 bg-green-400 rounded-full mr-2 animate-pulse"></span>
                  Trusted by 500+ Practitioners
                </div>
                <h1 className="text-3xl md:text-5xl lg:text-6xl font-bold leading-tight">
                  Transform Your
                  <span className="bg-gradient-to-r from-amber-300 to-yellow-300 bg-clip-text text-transparent block md:inline"> Ayurvedic </span>
                  Practice
                </h1>
                <p className="text-base md:text-xl text-emerald-100 leading-relaxed">
                  The world's most advanced Panchakarma management platform. Seamlessly blend ancient wisdom with cutting-edge technology.
                </p>
              </div>
              
              <div className="flex flex-col sm:flex-row gap-3 md:gap-4">
                <button className="group bg-gradient-to-r from-amber-500 to-orange-500 text-white px-6 py-3 md:px-8 md:py-4 rounded-xl font-semibold hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1 text-sm md:text-base">
                  Start Free Trial →
                </button>
                <button className="group bg-white/10 backdrop-blur-sm text-white border-2 border-white/30 px-6 py-3 md:px-8 md:py-4 rounded-xl font-semibold hover:bg-white/20 transition-all duration-300 text-sm md:text-base">
                  📺 Watch Demo
                </button>
              </div>
              
              <div className="flex items-center space-x-4 md:space-x-6 pt-4">
                <div className="text-center">
                  <div className="text-xl md:text-2xl font-bold text-amber-300">500+</div>
                  <div className="text-xs md:text-sm text-emerald-200">Active Practitioners</div>
                </div>
                <div className="w-px h-8 md:h-12 bg-white/30"></div>
                <div className="text-center">
                  <div className="text-xl md:text-2xl font-bold text-amber-300">10K+</div>
                  <div className="text-xs md:text-sm text-emerald-200">Treatments Managed</div>
                </div>
                <div className="w-px h-8 md:h-12 bg-white/30"></div>
                <div className="text-center">
                  <div className="text-xl md:text-2xl font-bold text-amber-300">98%</div>
                  <div className="text-xs md:text-sm text-emerald-200">Satisfaction Rate</div>
                </div>
              </div>
            </div>
            
            <div className="relative lg:pl-12 mt-8 lg:mt-0">
              <div className="relative z-10">
                <div className="bg-white rounded-xl md:rounded-2xl shadow-2xl p-4 md:p-6 transform md:rotate-3 hover:rotate-0 transition-transform duration-500">
                  <div className="bg-gradient-to-r from-emerald-500 to-amber-500 rounded-lg p-3 md:p-4 mb-4">
                    <div className="flex items-center justify-between text-white">
                      <span className="font-semibold text-sm md:text-base">Patient Dashboard</span>
                      <div className="flex space-x-1">
                        <div className="w-2 h-2 md:w-3 md:h-3 bg-white/30 rounded-full"></div>
                        <div className="w-2 h-2 md:w-3 md:h-3 bg-white/30 rounded-full"></div>
                        <div className="w-2 h-2 md:w-3 md:h-3 bg-white/60 rounded-full"></div>
                      </div>
                    </div>
                  </div>
                  <div className="space-y-3">
                    <div className="flex items-center space-x-3">
                      <div className="w-8 h-8 md:w-10 md:h-10 bg-emerald-100 rounded-full flex items-center justify-center">
                        🧘‍♀️
                      </div>
                      <div>
                        <div className="font-medium text-gray-900 text-sm md:text-base">Abhyanga Therapy</div>
                        <div className="text-xs md:text-sm text-gray-500">Next session: Tomorrow 10:00 AM</div>
                      </div>
                    </div>
                    <div className="bg-emerald-50 rounded-lg p-3">
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-xs md:text-sm font-medium text-emerald-700">Progress</span>
                        <span className="text-xs md:text-sm text-emerald-600">85%</span>
                      </div>
                      <div className="w-full bg-emerald-200 rounded-full h-1.5 md:h-2">
                        <div className="bg-gradient-to-r from-emerald-500 to-emerald-600 h-1.5 md:h-2 rounded-full w-4/5"></div>
                      </div>
                    </div>
                  </div>
                </div>
                
                <div className="absolute -top-4 -right-4 md:-top-8 md:-right-8 bg-amber-400 rounded-full p-2 md:p-4 shadow-lg animate-bounce delay-500">
                  <span className="text-white font-bold text-sm md:text-lg">✓</span>
                </div>
                
                <div className="absolute -bottom-3 -left-3 md:-bottom-6 md:-left-6 bg-emerald-500 rounded-lg md:rounded-xl p-2 md:p-3 shadow-lg">
                  <div className="text-white text-xs md:text-sm font-medium">📊 Analytics</div>
                  <div className="text-emerald-100 text-xs">Real-time insights</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Therapies Section - Responsive */}
      <section id="therapies" className="py-12 md:py-16 bg-white">
        <div className="container mx-auto px-4">
          <div className="text-center mb-8 md:mb-12">
            <span className="text-emerald-600 font-semibold text-sm md:text-base">Traditional Therapies</span>
            <h2 className="text-2xl md:text-3xl font-bold text-emerald-800 mt-2">Our Healing Treatments</h2>
            <div className="w-16 md:w-24 h-1 bg-amber-500 mx-auto mt-3 md:mt-4"></div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6 lg:gap-8">
            {therapies.map((therapy, index) => (
              <div key={index} className="bg-emerald-50 p-4 md:p-6 rounded-xl shadow-md hover:shadow-lg transition border border-emerald-200">
                <div className="flex justify-center mb-3 md:mb-4">
                  {therapy.icon}
                </div>
                <h3 className="text-lg md:text-xl font-semibold text-emerald-800 text-center mb-2">{therapy.title}</h3>
                <p className="text-emerald-700 text-center text-sm md:text-base">{therapy.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section - Responsive */}
      <section className="py-12 md:py-20 bg-gradient-to-br from-emerald-50 via-white to-amber-50 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-20 md:h-32 bg-gradient-to-b from-emerald-50 to-transparent"></div>
        
        <div className="relative container mx-auto px-4">
          <div className="text-center mb-8 md:mb-16">
            <div className="inline-flex items-center bg-emerald-50 rounded-full px-3 py-1 md:px-4 md:py-2 text-emerald-600 font-medium mb-3 md:mb-4 text-sm md:text-base">
              <span className="w-1.5 h-1.5 md:w-2 md:h-2 bg-emerald-500 rounded-full mr-2"></span>
              Powerful Features
            </div>
            <h2 className="text-2xl md:text-4xl lg:text-5xl font-bold text-gray-900 mb-4 md:mb-6">
              Everything You Need for
              <span className="bg-gradient-to-r from-emerald-600 to-amber-600 bg-clip-text text-transparent block md:inline"> Excellence</span>
            </h2>
            <p className="text-base md:text-xl text-gray-600 max-w-3xl mx-auto px-4">
              Revolutionary features designed to elevate your Ayurvedic practice
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6 lg:gap-8">
            <div className="group bg-gradient-to-br from-white to-emerald-50 p-4 md:p-6 lg:p-8 rounded-xl md:rounded-2xl shadow-sm hover:shadow-xl transition-all duration-500 hover:-translate-y-1 border border-emerald-100">
              <div className="w-12 h-12 md:w-16 md:h-16 bg-gradient-to-br from-emerald-500 to-emerald-600 rounded-xl md:rounded-2xl flex items-center justify-center mb-4 md:mb-6 group-hover:scale-110 transition-transform duration-300">
                <FaCalendarAlt className="text-xl md:text-2xl text-white" />
              </div>
              <h3 className="text-lg md:text-xl font-bold text-gray-900 mb-2 md:mb-3">Smart Scheduling</h3>
              <p className="text-gray-600 text-sm md:text-base">AI-powered scheduling that optimizes therapy sessions based on availability.</p>
            </div>
            
            <div className="group bg-gradient-to-br from-white to-amber-50 p-4 md:p-6 lg:p-8 rounded-xl md:rounded-2xl shadow-sm hover:shadow-xl transition-all duration-500 hover:-translate-y-1 border border-amber-100">
              <div className="w-12 h-12 md:w-16 md:h-16 bg-gradient-to-br from-amber-500 to-orange-500 rounded-xl md:rounded-2xl flex items-center justify-center mb-4 md:mb-6 group-hover:scale-110 transition-transform duration-300">
                <FaClinicMedical className="text-xl md:text-2xl text-white" />
              </div>
              <h3 className="text-lg md:text-xl font-bold text-gray-900 mb-2 md:mb-3">Patient Management</h3>
              <p className="text-gray-600 text-sm md:text-base">Comprehensive tracking with personalized treatment plans and monitoring.</p>
            </div>
            
            <div className="group bg-gradient-to-br from-white to-purple-50 p-4 md:p-6 lg:p-8 rounded-xl md:rounded-2xl shadow-sm hover:shadow-xl transition-all duration-500 hover:-translate-y-1 border border-purple-100">
              <div className="w-12 h-12 md:w-16 md:h-16 bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl md:rounded-2xl flex items-center justify-center mb-4 md:mb-6 group-hover:scale-110 transition-transform duration-300">
                <FaChartLine className="text-xl md:text-2xl text-white" />
              </div>
              <h3 className="text-lg md:text-xl font-bold text-gray-900 mb-2 md:mb-3">Advanced Analytics</h3>
              <p className="text-gray-600 text-sm md:text-base">Progress tracking with visualizations and personalized insights.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Benefits Section - Responsive */}
      <section className="py-12 md:py-16 bg-gradient-to-br from-emerald-100 via-white to-amber-100">
        <div className="container mx-auto px-4">
          <div className="text-center mb-8 md:mb-12">
            <span className="text-emerald-600 font-semibold text-sm md:text-base">Why Choose Panchakarma</span>
            <h2 className="text-2xl md:text-3xl font-bold text-emerald-800 mt-2">Holistic Benefits</h2>
            <div className="w-16 md:w-24 h-1 bg-amber-500 mx-auto mt-3 md:mt-4"></div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6 lg:gap-8">
            <div className="bg-white p-4 md:p-6 rounded-xl shadow-md border border-emerald-200">
              <div className="w-10 h-10 md:w-12 md:h-12 bg-emerald-100 rounded-full flex items-center justify-center mb-3 md:mb-4">
                <FaLeaf className="text-emerald-700 text-lg md:text-xl" />
              </div>
              <h3 className="text-lg md:text-xl font-semibold text-emerald-800 mb-2 md:mb-3">Detoxification</h3>
              <p className="text-emerald-700 text-sm md:text-base">Eliminate deep-rooted toxins from your body and restore natural balance.</p>
            </div>
            <div className="bg-white p-4 md:p-6 rounded-xl shadow-md border border-amber-200">
              <div className="w-10 h-10 md:w-12 md:h-12 bg-amber-100 rounded-full flex items-center justify-center mb-3 md:mb-4">
                <FaHeart className="text-amber-700 text-lg md:text-xl" />
              </div>
              <h3 className="text-lg md:text-xl font-semibold text-amber-800 mb-2 md:mb-3">Rejuvenation</h3>
              <p className="text-amber-700 text-sm md:text-base">Revitalize your body, mind and spirit for optimal wellness.</p>
            </div>
            <div className="bg-white p-4 md:p-6 rounded-xl shadow-md border border-emerald-200">
              <div className="w-10 h-10 md:w-12 md:h-12 bg-emerald-100 rounded-full flex items-center justify-center mb-3 md:mb-4">
                <FaSpa className="text-emerald-700 text-lg md:text-xl" />
              </div>
              <h3 className="text-lg md:text-xl font-semibold text-emerald-800 mb-2 md:mb-3">Balance Restoration</h3>
              <p className="text-emerald-700 text-sm md:text-base">Restore harmony to your doshas for complete wellbeing.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials Section - Responsive */}
      <section className="py-12 md:py-20 bg-gradient-to-r from-emerald-700 to-emerald-800 text-white relative overflow-hidden">
        <div className="absolute inset-0 bg-black/20"></div>
        
        <div className="relative container mx-auto px-4">
          <div className="text-center mb-8 md:mb-16">
            <h2 className="text-2xl md:text-4xl lg:text-5xl font-bold text-white mb-4 md:mb-6">
              Loved by Practitioners
              <span className="text-amber-300 block md:inline"> Worldwide</span>
            </h2>
          </div>

          <div className="relative">
            <div className="flex justify-center">
              <div className="bg-white/95 backdrop-blur-sm rounded-xl md:rounded-2xl lg:rounded-3xl p-6 md:p-8 lg:p-12 max-w-4xl shadow-2xl border border-white/20 mx-4">
                <div className="flex flex-col lg:flex-row items-center gap-4 md:gap-6 lg:gap-8">
                  <div className="flex-shrink-0">
                    <div className="w-16 h-16 md:w-20 md:h-20 bg-gradient-to-br from-emerald-500 to-emerald-600 rounded-full flex items-center justify-center text-2xl md:text-3xl">
                      {testimonials[currentTestimonial].image}
                    </div>
                  </div>
                  <div className="text-center lg:text-left">
                    <div className="text-lg md:text-xl lg:text-2xl xl:text-3xl font-bold text-gray-900 mb-3 md:mb-4 leading-relaxed">
                      {testimonials[currentTestimonial].text}
                    </div>
                    <div className="flex flex-col lg:flex-row lg:items-center gap-1 md:gap-2">
                      <div className="font-bold text-emerald-700 text-base md:text-lg">
                        {testimonials[currentTestimonial].name}
                      </div>
                      <div className="text-gray-600 font-medium text-sm md:text-base">
                        {testimonials[currentTestimonial].role}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex justify-center mt-6 md:mt-8 space-x-1 md:space-x-2">
              {testimonials.map((_, index) => (
                <button
                  key={index}
                  onClick={() => setCurrentTestimonial(index)}
                  className={`w-2 h-2 md:w-3 md:h-3 rounded-full transition-all duration-300 ${
                    index === currentTestimonial
                      ? 'bg-amber-400 w-4 md:w-8'
                      : 'bg-white/30 hover:bg-white/50'
                  }`}
                  aria-label={`View testimonial ${index + 1}`}
                />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section - Responsive */}
      <section className="py-12 md:py-20 bg-gradient-to-br from-amber-100 via-white to-emerald-100">
        <div className="container mx-auto px-4 text-center">
          <div className="max-w-4xl mx-auto">
            <h2 className="text-2xl md:text-4xl lg:text-5xl font-bold text-emerald-800 mb-4 md:mb-6">
              Start Your
              <span className="text-amber-600 block md:inline"> Wellness Journey </span>
              Today
            </h2>
            
            <p className="text-base md:text-xl text-emerald-700 mb-8 md:mb-12 leading-relaxed px-4">
              Join over 500 practitioners who have revolutionized their Ayurvedic practice.
              <span className="font-semibold text-amber-600"> Get 30 days free trial!</span>
            </p>
            
            <div className="flex flex-col sm:flex-row justify-center gap-3 md:gap-6 mb-8 md:mb-12">
              <button className="bg-gradient-to-r from-emerald-600 to-emerald-700 text-white px-6 py-3 md:px-8 md:py-4 rounded-xl font-semibold hover:shadow-xl transition-all duration-300 text-sm md:text-base">
                Book a Consultation
              </button>
              
              <button className="bg-gradient-to-r from-amber-500 to-orange-500 text-white px-6 py-3 md:px-8 md:py-4 rounded-xl font-semibold hover:shadow-xl transition-all duration-300 text-sm md:text-base">
                Explore Treatments
              </button>
            </div>
            
            <div className="flex flex-wrap justify-center items-center gap-4 md:gap-6 lg:gap-8 text-emerald-600 text-sm md:text-base">
              <div className="flex items-center">
                <span className="text-emerald-600 mr-1 md:mr-2">✓</span>
                <span className="font-medium">30-Day Free Trial</span>
              </div>
              <div className="flex items-center">
                <span className="text-emerald-600 mr-1 md:mr-2">✓</span>
                <span className="font-medium">No Setup Fees</span>
              </div>
              <div className="flex items-center">
                <span className="text-emerald-600 mr-1 md:mr-2">✓</span>
                <span className="font-medium">24/7 Support</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer - Responsive */}
      <footer className="bg-emerald-900 text-emerald-100 py-8 md:py-12">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8">
            <div>
              <h3 className="text-lg md:text-xl font-semibold mb-3 md:mb-4 text-amber-200">Panchakarma Therapy</h3>
              <p className="mb-4 text-sm md:text-base">Ancient healing for modern wellness. Rejuvenate your body, mind and spirit through authentic Ayurvedic practices.</p>
              <div className="flex space-x-3 md:space-x-4">
                {['facebook', 'instagram', 'youtube'].map((platform) => (
                  <a key={platform} href="#" className="text-amber-200 hover:text-amber-400 transition text-lg md:text-xl">
                    <i className={`fab fa-${platform}`}></i>
                  </a>
                ))}
              </div>
            </div>
            
            <div>
              <h3 className="text-lg md:text-xl font-semibold mb-3 md:mb-4 text-amber-200">Quick Links</h3>
              <ul className="space-y-1 md:space-y-2">
                {['Home', 'Therapies', 'About Us', 'Contact'].map((link) => (
                  <li key={link}>
                    <a href={`#${link.toLowerCase().replace(' ', '')}`} className="hover:text-amber-400 transition text-sm md:text-base">
                      {link}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
            
            <div>
              <h3 className="text-lg md:text-xl font-semibold mb-3 md:mb-4 text-amber-200">Contact Us</h3>
              <p className="mb-1 md:mb-2 text-sm md:text-base">123 Ayurveda Lane</p>
              <p className="mb-1 md:mb-2 text-sm md:text-base">Wellness City, WC 12345</p>
              <p className="mb-1 md:mb-2 text-sm md:text-base">info@ayurvedapanchakarma.com</p>
              <p className="text-sm md:text-base">(555) 123-HEAL</p>
            </div>
          </div>
          
          <div className="border-t border-emerald-800 mt-6 md:mt-8 pt-6 md:pt-8 text-center text-amber-200 text-sm md:text-base">
            <p>© {new Date().getFullYear()} Ayurvedic Panchakarma Center. All rights reserved.</p>
          </div>
        </div>
      </footer>

      {/* Fully Responsive Chatbot */}
      <div className="fixed bottom-4 right-4 md:bottom-6 md:right-6 z-50">
        {isChatOpen ? (
          <div className="w-full h-[calc(100vh-5rem)] md:w-96 md:h-[32rem] 
                          fixed md:relative inset-0 md:inset-auto
                          bg-white/95 backdrop-blur-md rounded-none md:rounded-2xl 
                          shadow-2xl flex flex-col border border-emerald-200
                          md:bottom-6 md:right-6">
            
            {/* Chat Header */}
            <div className="bg-gradient-to-r from-emerald-600 to-emerald-700 
                            text-white p-4 rounded-t-none md:rounded-t-2xl 
                            flex justify-between items-center sticky top-0 z-10">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-emerald-500 rounded-full flex items-center justify-center">
                  <FaComments className="text-white text-sm" />
                </div>
                <div>
                  <h3 className="font-semibold text-sm md:text-base">Ayurvedic Assistant</h3>
                  <p className="text-emerald-100 text-xs">Online • Powered by AI</p>
                </div>
              </div>
              <button 
                onClick={() => setIsChatOpen(false)} 
                className="text-white hover:bg-emerald-800 rounded-full p-2 transition-colors"
                aria-label="Close chat"
              >
                <FaTimes className="text-lg" />
              </button>
            </div>
            
            {/* Messages Area */}
            <div className="flex-1 p-3 md:p-4 overflow-y-auto bg-gradient-to-b from-emerald-50 to-white space-y-3 md:space-y-4">
              {messages.map((message, index) => (
                <div key={index} className={`flex ${message.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[85%] md:max-w-xs px-3 py-2 md:px-4 md:py-3 rounded-xl md:rounded-2xl shadow-sm ${
                    message.sender === 'user' 
                      ? 'bg-gradient-to-r from-emerald-500 to-emerald-600 text-white rounded-br-md' 
                      : 'bg-white text-gray-800 border border-gray-100 rounded-bl-md'
                  }`}>
                    <p className="text-sm leading-relaxed break-words">{message.text}</p>
                  </div>
                </div>
              ))}
              {isLoading && (
                <div className="flex justify-start">
                  <div className="bg-white text-gray-800 border border-gray-100 rounded-xl md:rounded-2xl rounded-bl-md px-3 py-2 md:px-4 md:py-3 max-w-[85%] md:max-w-xs">
                    <div className="flex items-center space-x-2">
                      <div className="flex space-x-1">
                        <div className="w-1.5 h-1.5 md:w-2 md:h-2 bg-emerald-400 rounded-full animate-bounce"></div>
                        <div className="w-1.5 h-1.5 md:w-2 md:h-2 bg-emerald-400 rounded-full animate-bounce" style={{animationDelay: '0.1s'}}></div>
                        <div className="w-1.5 h-1.5 md:w-2 md:h-2 bg-emerald-400 rounded-full animate-bounce" style={{animationDelay: '0.2s'}}></div>
                      </div>
                      <span className="text-xs md:text-sm text-gray-500">Thinking...</span>
                    </div>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>
            
            {/* Input Area */}
            <div className="p-3 md:p-4 bg-white rounded-b-none md:rounded-b-2xl border-t border-gray-100 sticky bottom-0">
              {isRateLimited && (
                <div className="mb-2 md:mb-3 p-2 bg-amber-50 border border-amber-200 
                                text-amber-800 text-xs md:text-sm rounded-lg text-center animate-pulse">
                  ⏳ Please wait 60 seconds before next message
                </div>
              )}
              
              <div className="flex space-x-2">
                <input
                  type="text"
                  value={inputMessage}
                  onChange={(e) => setInputMessage(e.target.value)}
                  onKeyPress={handleKeyPress}
                  placeholder={isRateLimited ? "Please wait..." : "Ask about Ayurveda..."}
                  className="flex-1 border text-black border-gray-200 rounded-lg md:rounded-xl 
                             px-3 py-2 md:px-4 md:py-3 focus:outline-none focus:ring-2 
                             focus:ring-emerald-500 focus:border-transparent text-sm"
                  disabled={isLoading || isRateLimited}
                />
                <button 
                  onClick={handleSendMessage}
                  disabled={isLoading || isRateLimited || inputMessage.trim() === ""}
                  className="bg-gradient-to-r from-emerald-500 to-emerald-600 text-white 
                             px-3 py-2 md:px-4 md:py-3 rounded-lg md:rounded-xl hover:shadow-lg 
                             transition-all duration-200 flex items-center justify-center 
                             disabled:opacity-50 disabled:cursor-not-allowed min-w-[3rem] md:min-w-[3.5rem]"
                  aria-label="Send message"
                >
                  {isLoading ? (
                    <div className="w-3 h-3 md:w-4 md:h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  ) : isRateLimited ? (
                    <span className="text-xs md:text-sm">⏳</span>
                  ) : (
                    <FaPaperPlane className="text-sm md:text-base" />
                  )}
                </button>
              </div>
              <div className="flex justify-center mt-1 md:mt-2">
                <p className="text-[10px] md:text-xs text-gray-400">Powered by AI • Ayurvedic expertise</p>
              </div>
            </div>
          </div>
        ) : (
          <button
            onClick={() => setIsChatOpen(true)}
            className="group w-12 h-12 md:w-16 md:h-16 bg-gradient-to-r from-emerald-500 to-emerald-600 
                       rounded-full shadow-xl flex items-center justify-center text-white 
                       hover:shadow-2xl transition-all duration-300 hover:scale-110"
            aria-label="Open chat"
          >
            <div className="relative">
              <FaComments className="text-lg md:text-2xl" />
              <div className="absolute -top-0.5 -right-0.5 md:-top-1 md:-right-1 w-2 h-2 md:w-3 md:h-3 bg-amber-400 rounded-full animate-pulse"></div>
            </div>
          </button>
        )}
      </div>
    </div>
  );
};

export default HomePage;