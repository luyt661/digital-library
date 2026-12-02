import React, { useState, useEffect, useRef } from 'react';
import apiClient from '@/api/apiClient';
import { useAuth } from '@/auth/AuthContext';
import { toast } from 'react-hot-toast';

export default function NotificationBell() {
    const { user } = useAuth();
    const [notifications, setNotifications] = useState([]);
    const [unreadCount, setUnreadCount] = useState(0);
    const [showDropdown, setShowDropdown] = useState(false);
    const dropdownRef = useRef(null);
    const lastNotifCountRef = useRef(0);

    const currentMemberId = user?.memberId || user?.id;

    const fetchNotifications = async () => {
        if (!currentMemberId) return;
        try {
            const response = await apiClient.get('/api/notifications', { params: { memberId: currentMemberId } });
            const list = Array.isArray(response.data) ? response.data : [];
            const unread = list.filter(n => n.status === 'UNREAD').length;
            
            // Pop up a toast if a new notification arrived while active
            if (lastNotifCountRef.current > 0 && unread > lastNotifCountRef.current && list.length > 0) {
                const newest = list[0];
                toast(newest.message, { icon: '🔔', duration: 4000 });
            }
            lastNotifCountRef.current = unread;
            
            setNotifications(list);
            setUnreadCount(unread);
        } catch (error) {
            // Silently handle error
        }
    };

    useEffect(() => {
        if (!currentMemberId) return;

        fetchNotifications();
        const interval = setInterval(fetchNotifications, 4000); // Poll every 4 seconds

        return () => clearInterval(interval);
    }, [currentMemberId]);

    // Close dropdown on click outside
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setShowDropdown(false);
            }
        };
        if (showDropdown) {
            document.addEventListener('mousedown', handleClickOutside);
        }
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, [showDropdown]);

    const markAsRead = async (id) => {
        try {
            await apiClient.patch(`/api/notifications/${id}/read`);
            setNotifications(prev => prev.map(n => n.id === id ? { ...n, status: 'READ' } : n));
            setUnreadCount(prev => Math.max(0, prev - 1));
            lastNotifCountRef.current = Math.max(0, lastNotifCountRef.current - 1);
        } catch (error) {
            console.error("Failed to mark as read", error);
        }
    };

    const markAllAsRead = async () => {
        const unreadList = notifications.filter(n => n.status === 'UNREAD');
        for (const notif of unreadList) {
            markAsRead(notif.id);
        }
    };

    return (
        <div className="relative" ref={dropdownRef}>
            <button 
                onClick={() => setShowDropdown(!showDropdown)}
                className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-muted transition-colors relative group"
                title="Notifications"
            >
                <span className="material-symbols-outlined text-muted-foreground group-hover:text-primary text-[22px]">notifications</span>
                {unreadCount > 0 && (
                    <span className="absolute top-1 right-1 min-w-[18px] h-[18px] px-1 flex items-center justify-center bg-destructive text-[10px] font-bold text-white rounded-full border-2 border-background animate-pulse">
                        {unreadCount > 9 ? '9+' : unreadCount}
                    </span>
                )}
            </button>

            {showDropdown && (
                <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-card border border-border rounded-xl shadow-2xl z-[150] overflow-hidden animate-in fade-in zoom-in-95 duration-200">
                    <div className="p-4 border-b border-border bg-card flex justify-between items-center">
                        <div className="flex items-center gap-2">
                            <h3 className="font-bold text-sm text-foreground">Notifications</h3>
                            {unreadCount > 0 && (
                                <span className="px-2 py-0.5 text-[10px] bg-primary/10 text-primary font-bold rounded-full">
                                    {unreadCount} new
                                </span>
                            )}
                        </div>
                        {unreadCount > 0 && (
                            <button 
                                onClick={markAllAsRead}
                                className="text-xs text-primary hover:underline font-semibold"
                            >
                                Mark all as read
                            </button>
                        )}
                    </div>
                    
                    <div className="max-h-96 overflow-y-auto divide-y divide-border/50">
                        {notifications.length === 0 ? (
                            <div className="p-8 text-center text-muted-foreground text-sm flex flex-col items-center">
                                <span className="material-symbols-outlined text-3xl text-muted-foreground/50 mb-2">notifications_off</span>
                                <p>No notifications yet</p>
                            </div>
                        ) : (
                            notifications.map(n => (
                                <div 
                                    key={n.id} 
                                    className={`p-4 text-sm hover:bg-muted/50 transition-colors cursor-pointer flex gap-3 items-start ${n.status === 'UNREAD' ? 'bg-primary/5 font-medium' : 'text-muted-foreground'}`}
                                    onClick={() => n.status === 'UNREAD' && markAsRead(n.id)}
                                >
                                    <span className={`material-symbols-outlined text-[20px] mt-0.5 shrink-0 ${n.status === 'UNREAD' ? 'text-primary' : 'text-muted-foreground'}`}>
                                        {n.type?.includes('APPROVED') ? 'check_circle' : n.type?.includes('REJECTED') ? 'cancel' : 'info'}
                                    </span>
                                    <div className="flex-1 min-w-0">
                                        <p className="text-foreground text-xs leading-relaxed break-words">{n.message}</p>
                                        <span className="text-[10px] text-muted-foreground mt-1.5 block">
                                            {n.createdAt ? new Date(n.createdAt).toLocaleString() : ''}
                                        </span>
                                    </div>
                                    {n.status === 'UNREAD' && (
                                        <div className="w-2 h-2 rounded-full bg-primary mt-1.5 shrink-0"></div>
                                    )}
                                </div>
                            ))
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}
