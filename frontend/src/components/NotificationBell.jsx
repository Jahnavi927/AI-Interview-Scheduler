import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { FiBell, FiCheck, FiCheckCircle } from "react-icons/fi";
import {
  getNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from "../services/notificationService";
import { formatDateTime } from "./UI";

export default function NotificationBell() {
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState([]);
  const [unread, setUnread] = useState(0);
  const [migrationRequired, setMigrationRequired] = useState(false);
  const ref = useRef(null);
  const navigate = useNavigate();

  const load = async () => {
    try {
      const { data } = await getNotifications();
      setItems(data.data || []);
      setUnread(data.unreadCount || 0);
      setMigrationRequired(Boolean(data.migrationRequired));
    } catch {
      // keep bell unobtrusive
    }
  };

  useEffect(() => {
    load();
    const interval = setInterval(load, 45000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const onClickOutside = (e) => {
      if (ref.current && !ref.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, []);

  const handleOpen = () => {
    const next = !open;
    setOpen(next);
    if (next) load();
  };

  const handleItemClick = async (item) => {
    if (!item.is_read) {
      try {
        await markNotificationRead(item.id);
        setItems((prev) => prev.map((n) => (n.id === item.id ? { ...n, is_read: true } : n)));
        setUnread((u) => Math.max(0, u - 1));
      } catch {
        // ignore
      }
    }
    setOpen(false);
    if (item.link) navigate(item.link);
  };

  const handleMarkAll = async () => {
    try {
      await markAllNotificationsRead();
      setItems((prev) => prev.map((n) => ({ ...n, is_read: true })));
      setUnread(0);
    } catch {
      // ignore
    }
  };

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={handleOpen}
        aria-label="Notifications"
        className="relative p-2.5 rounded-xl bg-white/80 hover:bg-violet-50 border border-violet-100 text-[#1e1b2e] transition-colors"
      >
        <FiBell className="w-4.5 h-4.5" />
        {unread > 0 && (
          <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-gradient-to-r from-violet-600 to-cyan-500 text-white text-[10px] font-bold flex items-center justify-center shadow-sm">
            {unread > 9 ? "9+" : unread}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-2xl bg-white/95 backdrop-blur-xl border border-violet-100 shadow-2xl z-50 overflow-hidden">
          <div className="px-4 py-3 border-b border-violet-100 flex items-center justify-between">
            <h3 className="text-sm font-bold text-[#1e1b2e]">Notifications</h3>
            {unread > 0 && (
              <button
                onClick={handleMarkAll}
                className="text-xs font-semibold text-violet-700 hover:underline inline-flex items-center gap-1"
              >
                <FiCheck className="w-3.5 h-3.5" /> Mark all read
              </button>
            )}
          </div>

          <div className="max-h-96 overflow-y-auto divide-y divide-violet-50">
            {migrationRequired ? (
              <div className="p-5 text-xs text-amber-800 bg-amber-50/70">
                Run <code className="font-mono">backend/migrations/001_wen_upgrade.sql</code> in Supabase SQL Editor to enable persistent notifications.
              </div>
            ) : items.length === 0 ? (
              <div className="p-8 text-center text-sm text-[#64607d]">
                <FiCheckCircle className="w-6 h-6 mx-auto mb-2 text-violet-300" />
                You're all caught up!
              </div>
            ) : (
              items.map((item) => (
                <button
                  key={item.id}
                  onClick={() => handleItemClick(item)}
                  className={`w-full text-left px-4 py-3 hover:bg-violet-50/60 transition-colors flex gap-3 ${
                    !item.is_read ? "bg-violet-50/40" : ""
                  }`}
                >
                  <span
                    className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${
                      !item.is_read ? "bg-violet-600" : "bg-transparent"
                    }`}
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-bold text-[#1e1b2e]">{item.title}</p>
                    <p className="text-xs text-[#64607d] mt-0.5 line-clamp-2">{item.message}</p>
                    <p className="text-[10px] text-slate-400 mt-1">
                      {formatDateTime(item.created_at)}
                    </p>
                  </div>
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
