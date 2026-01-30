import React, { useState } from 'react';
// Fix: Added missing EmptyState import
import { Card, Button, Input, AppIcon, EmptyState } from '../components/UI';
import { ICONS } from '../constants';
import { Conversation, Message } from '../types';

const MOCK_CONVERSATIONS: Conversation[] = [
  { id: '1', participantName: 'John Doe', lastMessage: 'The Tesla Model 3 is great!', time: '10:30 AM', unreadCount: 2 },
  { id: '2', participantName: 'Jane Smith', lastMessage: 'When is my next service due?', time: 'Yesterday', unreadCount: 0 },
  { id: '3', participantName: 'Robert Wilson', lastMessage: 'Attached the toll receipts.', time: 'Monday', unreadCount: 0 },
];

const MOCK_MESSAGES: Message[] = [
  { id: '1', senderId: '1', senderName: 'John Doe', text: 'Hi, I have a question about my booking.', timestamp: '10:00 AM', isMe: false },
  { id: '2', senderId: 'me', senderName: 'Admin', text: 'Sure John, how can I help?', timestamp: '10:05 AM', isMe: true },
  { id: '3', senderId: '1', senderName: 'John Doe', text: 'The Tesla Model 3 is great! Do you have Model Y available for next month?', timestamp: '10:30 AM', isMe: false },
];

const Messages: React.FC = () => {
  const [selectedChat, setSelectedChat] = useState<string | null>('1');
  const [newMessage, setNewMessage] = useState('');

  return (
    <div className="h-[calc(100vh-140px)] flex flex-col md:flex-row gap-8 max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Sidebar - Conversations */}
      <div className={`w-full md:w-96 flex flex-col gap-6 ${selectedChat ? 'hidden md:flex' : 'flex'}`}>
        <h1 className="text-4xl font-bold text-slate-100 tracking-tight">Messages</h1>
        <Card className="flex-1 flex flex-col min-h-0 border-slate-800 shadow-sm">
          <div className="p-4 border-b border-slate-800">
            <Input 
              placeholder="Search conversations..." 
              icon={<AppIcon icon={ICONS.Search} size={16} />} 
              className="h-10"
            />
          </div>
          <div className="flex-1 overflow-y-auto">
            {MOCK_CONVERSATIONS.map((chat) => (
              <button
                key={chat.id}
                onClick={() => setSelectedChat(chat.id)}
                className={`w-full p-4 flex gap-4 text-left transition-colors hover:bg-slate-900/70 border-b border-slate-800 last:border-0 ${selectedChat === chat.id ? 'bg-slate-900' : ''}`}
              >
                <div className="w-14 h-14 rounded-full bg-gray-900 flex items-center justify-center text-white font-bold shrink-0 text-lg">
                  {chat.participantName[0]}
                </div>
                <div className="flex-1 min-w-0 py-0.5">
                  <div className="flex justify-between items-baseline mb-1">
                    <h4 className="text-base font-bold text-slate-100 truncate">{chat.participantName}</h4>
                    <span className="text-[11px] text-slate-500 font-bold uppercase tracking-wider">{chat.time}</span>
                  </div>
                  <p className="text-sm text-slate-500 truncate leading-relaxed">{chat.lastMessage}</p>
                </div>
                {chat.unreadCount > 0 && (
                  <div className="mt-1.5 w-2.5 h-2.5 rounded-full bg-blue-600 shadow-sm shadow-blue-200"></div>
                )}
              </button>
            ))}
          </div>
        </Card>
      </div>

      {/* Main Chat View */}
      <div className={`flex-1 flex flex-col min-h-0 ${!selectedChat ? 'hidden md:flex' : 'flex'}`}>
        {selectedChat ? (
          <Card className="flex-1 flex flex-col overflow-hidden border-slate-800 shadow-sm">
            {/* Chat Header */}
            <div className="p-4 border-b border-slate-800 flex items-center justify-between bg-slate-900/85 backdrop-blur-md sticky top-0 z-10">
              <div className="flex items-center gap-4">
                <Button 
                  variant="ghost" 
                  size="sm" 
                  className="md:hidden p-1 h-auto" 
                  onClick={() => setSelectedChat(null)}
                >
                  <AppIcon icon={ICONS.ChevronLeft} size={24} />
                </Button>
                <div className="w-11 h-11 rounded-full bg-slate-900 flex items-center justify-center text-white font-bold text-lg">
                  {MOCK_CONVERSATIONS.find(c => c.id === selectedChat)?.participantName[0]}
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-100">
                    {MOCK_CONVERSATIONS.find(c => c.id === selectedChat)?.participantName}
                  </h3>
                  <div className="flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
                    <span className="text-[11px] text-slate-500 font-bold uppercase tracking-widest">Active Now</span>
                  </div>
                </div>
              </div>
              <div className="flex gap-2">
                <Button variant="ghost" size="sm" className="p-2 h-auto text-slate-500 hover:text-slate-100"><AppIcon icon={ICONS.Search} size={20} /></Button>
                <Button variant="ghost" size="sm" className="p-2 h-auto text-slate-500 hover:text-slate-100"><AppIcon icon={ICONS.MoreHorizontal} size={20} /></Button>
              </div>
            </div>

            {/* Messages Stream */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-slate-900/30">
              {MOCK_MESSAGES.map((msg) => (
                <div 
                  key={msg.id} 
                  className={`flex ${msg.isMe ? 'justify-end' : 'justify-start'}`}
                >
                  <div className={`max-w-[70%] rounded-2xl px-5 py-3.5 shadow-sm ${msg.isMe ? 'bg-blue-600/90 text-white shadow-blue-500/25' : 'bg-slate-900 text-slate-100 border border-slate-800'}`}>
                    <p className="text-base leading-relaxed font-medium">{msg.text}</p>
                    <p className={`text-[10px] mt-2 font-bold uppercase tracking-widest opacity-60`}>
                      {msg.timestamp}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            {/* Message Input */}
            <div className="p-5 border-t border-slate-800 bg-slate-900/90">
              <form 
                className="flex gap-4" 
                onSubmit={(e) => { e.preventDefault(); setNewMessage(''); }}
              >
                <div className="flex-1 relative">
                  <input
                    type="text"
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    placeholder="Message..."
                    className="w-full bg-slate-900 border border-slate-800 rounded-2xl px-5 py-3.5 text-base focus:ring-2 focus:ring-blue-500/30 transition-all placeholder:text-slate-500 font-medium"
                  />
                  <div className="absolute right-3 top-1/2 -translate-y-1/2">
                    <Button variant="ghost" size="sm" className="p-1.5 h-auto text-slate-500 hover:text-blue-600">
                      <AppIcon icon={ICONS.Camera} size={20} />
                    </Button>
                  </div>
                </div>
                <Button type="submit" className="rounded-2xl px-6 bg-blue-600 hover:bg-blue-500 shadow-lg shadow-blue-500/30">
                  <AppIcon icon={ICONS.Send} size={20} className="text-white" />
                </Button>
              </form>
            </div>
          </Card>
        ) : (
          <EmptyState 
            title="Select a Conversation" 
            description="Choose a hirer from the sidebar to start a secure messaging session."
            icon={ICONS.MessageSquare}
          />
        )}
      </div>
    </div>
  );
};

export default Messages;
