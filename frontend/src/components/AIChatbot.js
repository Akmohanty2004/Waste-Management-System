import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bot, X, Send, User } from 'lucide-react';
import './AIChatbot.css';

const AIChatbot = ({ stats, users, cleaners, reports }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    {
      id: 1,
      type: 'bot',
      text: "👋 Hello! I'm your Clean India AI Assistant. I can help you with:\n\n📊 Platform Statistics\n👥 User Information\n💰 Commission Details\n📝 Report Analysis\n\nWhat would you like to know?",
    },
  ]);
  const [inputMessage, setInputMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  useEffect(() => {
    if (isOpen && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isOpen]);

  const getPlatformStats = () => {
    const totalUsers = users?.length || 0;
    const totalCleaners = cleaners?.length || 0;
    const totalReports = reports?.length || 0;
    const totalJobs = stats?.totalJobs || 0;
    const totalCommission = stats?.totalCommission || 0;
    const avgCommission = stats?.averageCommission || 0;
    const totalPayments = stats?.totalPayments || 0;

    const completedJobs = reports?.filter((r) => r.status === 'completed').length || 0;
    const pendingJobs = reports?.filter((r) => r.status === 'pending').length || 0;
    const rejectedJobs = reports?.filter((r) => r.verificationStatus === 'rejected').length || 0;

    const totalUserSpent = users?.reduce((sum, u) => sum + (u.totalSpent || 0), 0) || 0;
    const totalCleanerEarned = cleaners?.reduce((sum, c) => sum + (c.totalEarned || 0), 0) || 0;
    const totalUserPoints = users?.reduce((sum, u) => sum + (u.points || 0), 0) || 0;
    const totalCleanerPoints = cleaners?.reduce((sum, c) => sum + (c.points || 0), 0) || 0;

    const topUsers = [...(users || [])].sort((a, b) => (b.totalSpent || 0) - (a.totalSpent || 0)).slice(0, 3);
    const topCleaners = [...(cleaners || [])]
      .sort((a, b) => (b.completedJobs || 0) - (a.completedJobs || 0))
      .slice(0, 3);

    return {
      totalUsers,
      totalCleaners,
      totalReports,
      totalJobs,
      totalCommission,
      avgCommission,
      totalPayments,
      completedJobs,
      pendingJobs,
      rejectedJobs,
      totalUserSpent,
      totalCleanerEarned,
      totalUserPoints,
      totalCleanerPoints,
      topUsers,
      topCleaners,
    };
  };

  const generateResponse = async (userMessage) => {
    const message = userMessage.toLowerCase();
    const s = getPlatformStats();

    if (message.includes('hello') || message.includes('hi') || message.includes('hey')) {
      return `👋 Hello! Welcome to the Clean India Admin Portal. Ask me about:\n• Platform statistics 📊\n• User information 👥\n• Commission details 💰\n• Report analysis 📝\n• Cleaner performance 🧹`;
    }

    if (message.includes('help') || message.includes('what can you do')) {
      return `🤖 **Capabilities**\n\n📊 **Platform Statistics**: Users, cleaners, reports, completion rates\n💰 **Commission Details**: 8% fee, 90% cleaner payout, 2% eco points\n📝 **Report Analysis**: Waste type breakdown & statuses\n🧹 **Cleaner Performance**: Top performers & ratings`;
    }

    if (message.includes('overview') || message.includes('summary') || message.includes('platform status')) {
      const rate = s.totalReports > 0 ? Math.round((s.completedJobs / s.totalReports) * 100) : 0;
      return `📊 **Platform Overview**\n\n👥 **Users & Cleaners**\n• Total Users: ${s.totalUsers}\n• Total Cleaners: ${s.totalCleaners}\n\n📝 **Reports & Jobs**\n• Total Reports: ${s.totalReports}\n• Completed Jobs: ${s.completedJobs}\n• Pending Jobs: ${s.pendingJobs}\n• Rejected Jobs: ${s.rejectedJobs}\n• Completion Rate: ${rate}%\n\n💰 **Financial**\n• Total Payment Processed: ₹${s.totalPayments.toLocaleString('en-IN')}\n• Total Commission Collected: ₹${s.totalCommission.toLocaleString('en-IN')}\n• Average Commission/Job: ₹${s.avgCommission.toLocaleString('en-IN', { maximumFractionDigits: 2 })}\n\n⭐ **Points System**\n• User Points: ${Math.floor(s.totalUserPoints)} pts\n• Cleaner Points: ${Math.floor(s.totalCleanerPoints)} pts`;
    }

    if (message.includes('total user') || message.includes('how many users') || message.includes('users')) {
      return `👥 **User Statistics**\n\n• Total Users: ${s.totalUsers}\n• Total Cleaners: ${s.totalCleaners}\n• Total Spent by Users: ₹${s.totalUserSpent.toLocaleString('en-IN')}\n• Total User Points: ${Math.floor(s.totalUserPoints)} pts`;
    }

    if (message.includes('top cleaner') || message.includes('best cleaner') || message.includes('cleaner')) {
      if (s.topCleaners.length === 0) {
        return '🧹 No cleaners registered yet.';
      }
      let response = `🧹 **Top Performing Cleaners**\n\n`;
      s.topCleaners.forEach((cleaner, index) => {
        response += `${index + 1}. **${cleaner.name}** - ${cleaner.completedJobs || 0} jobs | ${
          cleaner.rating?.toFixed(1) || 0
        }⭐ rating | ₹${(cleaner.totalEarned || 0).toLocaleString('en-IN')} earned\n`;
      });
      return response;
    }

    if (message.includes('commission') || message.includes('revenue') || message.includes('earning')) {
      const adminCommission = (s.totalPayments * 8) / 100;
      const cleanerCash = (s.totalPayments * 90) / 100;
      const userPoints = (s.totalPayments * 1) / 100;
      const cleanerPoints = (s.totalPayments * 1) / 100;

      return `💰 **Commission & Revenue Breakdown**\n\n• Total Payment: ₹${s.totalPayments.toLocaleString('en-IN')}\n• Admin Commission (8%): ₹${adminCommission.toLocaleString('en-IN')}\n• Cleaner Cash (90%): ₹${cleanerCash.toLocaleString('en-IN')}\n• User Points (1%): ${Math.floor(userPoints)} pts\n• Cleaner Points (1%): ${Math.floor(cleanerPoints)} pts`;
    }

    if (message.includes('report') || message.includes('waste')) {
      const wasteTypes = {
        plastic: 0,
        organic: 0,
        electronic: 0,
        hazardous: 0,
        mixed: 0,
        other: 0,
      };
      reports?.forEach((report) => {
        if (wasteTypes[report.wasteType] !== undefined) {
          wasteTypes[report.wasteType]++;
        }
      });

      return `📝 **Waste Reports Analysis**\n\n• Total Reports: ${s.totalReports}\n• Completed: ${s.completedJobs}\n• Pending: ${s.pendingJobs}\n• Rejected: ${s.rejectedJobs}\n\n🗑️ **By Type**\n• Plastic: ${wasteTypes.plastic} | Organic: ${wasteTypes.organic} | Electronic: ${wasteTypes.electronic}\n• Hazardous: ${wasteTypes.hazardous} | Mixed: ${wasteTypes.mixed} | Other: ${wasteTypes.other}`;
    }

    return `🤔 Try asking:\n• "Show platform overview"\n• "Total users and cleaners"\n• "Commission details"\n• "Top cleaners"`;
  };

  const handleSendMessage = async () => {
    if (!inputMessage.trim()) return;
    const textToSend = inputMessage;
    const userMessageObj = {
      id: Date.now(),
      type: 'user',
      text: textToSend,
    };
    setMessages((prev) => [...prev, userMessageObj]);
    setInputMessage('');
    setIsTyping(true);

    setTimeout(async () => {
      const botResponse = await generateResponse(textToSend);
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now() + 1,
          type: 'bot',
          text: botResponse,
        },
      ]);
      setIsTyping(false);
    }, 350);
  };

  return (
    <>
      <motion.button
        type="button"
        className={`chatbot-button ${isOpen ? 'open' : ''}`}
        onClick={() => setIsOpen((prev) => !prev)}
        whileHover={{ scale: 1.08 }}
        whileTap={{ scale: 0.94 }}
        aria-label={isOpen ? 'Close AI Assistant' : 'Open AI Assistant'}
      >
        {isOpen ? <X size={24} /> : <Bot size={26} />}
      </motion.button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            className="chatbot-window"
            initial={{ opacity: 0, y: 24, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ type: 'spring', stiffness: 320, damping: 26 }}
          >
            <div className="chatbot-header">
              <div className="chatbot-header-info">
                <div className="chatbot-avatar">
                  <Bot size={20} />
                </div>
                <div>
                  <h3>AI Assistant</h3>
                  <p>Online • Live Telemetry</p>
                </div>
              </div>
              <button
                type="button"
                className="chatbot-minimize"
                onClick={() => setIsOpen(false)}
                aria-label="Minimize chat"
              >
                <X size={18} />
              </button>
            </div>

            <div className="chatbot-messages">
              {messages.map((message) => (
                <div key={message.id} className={`message ${message.type}`}>
                  <div className="message-avatar">
                    {message.type === 'bot' ? <Bot size={16} /> : <User size={16} />}
                  </div>
                  <div className="message-content">
                    <div className="message-text">
                      {message.text.split('\n').map((line, i, arr) => (
                        <React.Fragment key={i}>
                          {line.split(/(\*\*[^*]+\*\*)/g).map((part, j) =>
                            part.startsWith('**') && part.endsWith('**') ? (
                              <strong key={j}>{part.slice(2, -2)}</strong>
                            ) : (
                              <React.Fragment key={j}>{part}</React.Fragment>
                            )
                          )}
                          {i < arr.length - 1 && <br />}
                        </React.Fragment>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
              {isTyping && (
                <div className="message bot">
                  <div className="message-avatar">
                    <Bot size={16} />
                  </div>
                  <div className="message-content">
                    <div className="typing-indicator">
                      <span />
                      <span />
                      <span />
                    </div>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            <div className="chatbot-input">
              <input
                ref={inputRef}
                type="text"
                placeholder="Ask me anything about the platform..."
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleSendMessage();
                }}
              />
              <button type="button" onClick={handleSendMessage}>
                <Send size={15} />
              </button>
            </div>

            <div className="chatbot-suggestions">
              <button type="button" onClick={() => setInputMessage('Show platform overview')}>
                📊 Overview
              </button>
              <button type="button" onClick={() => setInputMessage('Total users and cleaners')}>
                👥 Users
              </button>
              <button type="button" onClick={() => setInputMessage('Commission details')}>
                💰 Commission
              </button>
              <button type="button" onClick={() => setInputMessage('Top cleaners')}>
                🧹 Top Cleaners
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default AIChatbot;
