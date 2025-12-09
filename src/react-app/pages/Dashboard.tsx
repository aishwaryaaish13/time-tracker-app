import { useState, useEffect } from "react";
import { useAuth } from "@getmocha/users-service/react";
import { useNavigate, Link } from "react-router";
import { Clock, Plus, Edit2, Trash2, LogOut, BarChart3, X } from "lucide-react";
import { format, parseISO } from "date-fns";

interface Activity {
  id: number;
  title: string;
  category: string;
  duration: number;
  date: string;
  created_at: string;
  updated_at: string;
}

const CATEGORIES = ["Work", "Exercise", "Learning", "Leisure", "Sleep", "Other"];

export default function DashboardPage() {
  const navigate = useNavigate();
  const { user, isPending, logout } = useAuth();
  const [activities, setActivities] = useState<Activity[]>([]);
  const [selectedDate, setSelectedDate] = useState(format(new Date(), "yyyy-MM-dd"));
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingActivity, setEditingActivity] = useState<Activity | null>(null);
  const [formData, setFormData] = useState({
    title: "",
    category: "Work",
    duration: "",
  });
  const [error, setError] = useState("");
  const [shake, setShake] = useState(false);

  useEffect(() => {
    if (!isPending && !user) {
      navigate("/");
    }
  }, [user, isPending, navigate]);

  useEffect(() => {
    if (user) {
      fetchActivities();
    }
  }, [user, selectedDate]);

  const fetchActivities = async () => {
    try {
      const response = await fetch(`/api/activities?date=${selectedDate}`, {
        credentials: "include",
      });
      if (response.ok) {
        const data = await response.json();
        setActivities(data.activities);
      }
    } catch (err) {
      console.error("Failed to fetch activities:", err);
    }
  };

  const totalMinutesToday = activities.reduce((sum, activity) => sum + activity.duration, 0);
  const remainingMinutes = 1440 - totalMinutesToday;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    const duration = parseInt(formData.duration);
    if (isNaN(duration) || duration <= 0) {
      setError("Duration must be a positive number");
      setShake(true);
      setTimeout(() => setShake(false), 400);
      return;
    }

    const totalWithNew = editingActivity
      ? totalMinutesToday - editingActivity.duration + duration
      : totalMinutesToday + duration;

    if (totalWithNew > 1440) {
      setError(`This would exceed the 1440-minute daily limit. You have ${remainingMinutes} minutes remaining.`);
      setShake(true);
      setTimeout(() => setShake(false), 400);
      return;
    }

    try {
      const url = editingActivity ? `/api/activities/${editingActivity.id}` : "/api/activities";
      const method = editingActivity ? "PUT" : "POST";

      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          ...formData,
          duration,
          date: selectedDate,
        }),
      });

      if (response.ok) {
        setIsModalOpen(false);
        setEditingActivity(null);
        setFormData({ title: "", category: "Work", duration: "" });
        fetchActivities();
      } else {
        const data = await response.json();
        setError(data.error || "Failed to save activity");
        setShake(true);
        setTimeout(() => setShake(false), 400);
      }
    } catch (err) {
      setError("Failed to save activity");
      setShake(true);
      setTimeout(() => setShake(false), 400);
    }
  };

  const handleEdit = (activity: Activity) => {
    setEditingActivity(activity);
    setFormData({
      title: activity.title,
      category: activity.category,
      duration: activity.duration.toString(),
    });
    setIsModalOpen(true);
    setError("");
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Are you sure you want to delete this activity?")) return;

    try {
      const response = await fetch(`/api/activities/${id}`, {
        method: "DELETE",
        credentials: "include",
      });

      if (response.ok) {
        fetchActivities();
      }
    } catch (err) {
      console.error("Failed to delete activity:", err);
    }
  };

  const handleSignOut = async () => {
    await logout();
    navigate("/");
  };

  const openAddModal = () => {
    setEditingActivity(null);
    setFormData({ title: "", category: "Work", duration: "" });
    setIsModalOpen(true);
    setError("");
  };

  if (isPending) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-950 via-violet-900 to-fuchsia-950 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-400"></div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-950 via-violet-900 to-fuchsia-950 relative overflow-hidden">
      {/* Animated background blobs */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 right-20 w-96 h-96 bg-primary-500/20 rounded-full mix-blend-multiply filter blur-3xl opacity-70 animate-blob"></div>
        <div className="absolute bottom-40 left-10 w-96 h-96 bg-accent-500/20 rounded-full mix-blend-multiply filter blur-3xl opacity-70 animate-blob-slow [animation-delay:2s]"></div>
      </div>

      <div className="relative z-10 min-h-screen flex flex-col">
        {/* Header */}
        <header className="bg-white/5 backdrop-blur-lg border-b border-white/10 sticky top-0 z-50 animate-fade-in-down">
          <div className="container mx-auto px-6 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="bg-gradient-to-br from-primary-400 to-accent-500 p-2.5 rounded-xl shadow-lg animate-float">
                  <Clock className="w-6 h-6 text-white" />
                </div>
                <span className="text-2xl font-bold bg-gradient-to-r from-primary-200 to-accent-200 bg-clip-text text-transparent">
                  TimeFlow
                </span>
              </div>
              <div className="flex items-center gap-4">
                <Link
                  to="/analytics"
                  className="flex items-center space-x-2 bg-white/10 backdrop-blur-sm hover:bg-white/20 text-white px-4 py-2 rounded-lg transition-all duration-300 border border-white/20 hover:border-primary-400/50 hover:scale-105 hover:shadow-lg hover:shadow-primary-500/30"
                >
                  <BarChart3 className="w-4 h-4" />
                  <span className="hidden sm:inline">Analytics</span>
                </Link>
                <button
                  onClick={handleSignOut}
                  className="flex items-center space-x-2 bg-white/10 backdrop-blur-sm hover:bg-red-500/20 text-white px-4 py-2 rounded-lg transition-all duration-300 border border-white/20 hover:border-red-400/50 hover:scale-105"
                >
                  <LogOut className="w-4 h-4" />
                  <span className="hidden sm:inline">Sign Out</span>
                </button>
              </div>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-1 container mx-auto px-6 py-8">
          <div className="max-w-6xl mx-auto">
            {/* Stats Cards */}
            <div className="grid md:grid-cols-3 gap-6 mb-8 animate-fade-in-up opacity-0 [animation-delay:200ms]">
              <div className="bg-white/5 backdrop-blur-lg rounded-2xl p-6 border border-white/10 hover:border-primary-400/50 transition-all duration-300 hover:scale-105 hover:shadow-xl hover:shadow-primary-500/20">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-purple-200 text-sm font-medium">Minutes Tracked</span>
                  <div className="bg-primary-500/20 p-2 rounded-lg">
                    <Clock className="w-4 h-4 text-primary-300" />
                  </div>
                </div>
                <div className="text-4xl font-bold text-white mb-1">{totalMinutesToday}</div>
                <div className="text-purple-300 text-sm">of 1440 minutes</div>
              </div>

              <div className="bg-white/5 backdrop-blur-lg rounded-2xl p-6 border border-white/10 hover:border-accent-400/50 transition-all duration-300 hover:scale-105 hover:shadow-xl hover:shadow-accent-500/20">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-purple-200 text-sm font-medium">Remaining</span>
                  <div className="bg-accent-500/20 p-2 rounded-lg">
                    <Clock className="w-4 h-4 text-accent-300" />
                  </div>
                </div>
                <div className="text-4xl font-bold text-white mb-1">{remainingMinutes}</div>
                <div className="text-purple-300 text-sm">minutes left</div>
              </div>

              <div className="bg-white/5 backdrop-blur-lg rounded-2xl p-6 border border-white/10 hover:border-fuchsia-400/50 transition-all duration-300 hover:scale-105 hover:shadow-xl hover:shadow-fuchsia-500/20">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-purple-200 text-sm font-medium">Activities</span>
                  <div className="bg-fuchsia-500/20 p-2 rounded-lg">
                    <BarChart3 className="w-4 h-4 text-fuchsia-300" />
                  </div>
                </div>
                <div className="text-4xl font-bold text-white mb-1">{activities.length}</div>
                <div className="text-purple-300 text-sm">logged today</div>
              </div>
            </div>

            {/* Date Selector and Add Button */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6 animate-fade-in-up opacity-0 [animation-delay:400ms]">
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                max={format(new Date(), "yyyy-MM-dd")}
                className="bg-white/10 backdrop-blur-sm text-white px-4 py-3 rounded-xl border border-white/20 focus:border-primary-400 focus:outline-none focus:ring-2 focus:ring-primary-400/50 transition-all duration-300 hover:bg-white/15"
              />
              <button
                onClick={openAddModal}
                className="flex items-center space-x-2 bg-gradient-to-r from-primary-500 to-accent-500 hover:from-primary-600 hover:to-accent-600 text-white px-6 py-3 rounded-xl font-semibold transition-all duration-300 shadow-lg hover:shadow-primary-500/50 hover:scale-105 hover:-translate-y-1"
              >
                <Plus className="w-5 h-5" />
                <span>Add Activity</span>
              </button>
            </div>

            {/* Activities List */}
            <div className="space-y-3 animate-fade-in-up opacity-0 [animation-delay:600ms]">
              {activities.length === 0 ? (
                <div className="bg-white/5 backdrop-blur-lg rounded-2xl p-12 text-center border border-white/10">
                  <Clock className="w-16 h-16 text-purple-300 mx-auto mb-4 opacity-50" />
                  <p className="text-purple-200 text-lg">No activities logged for this day</p>
                  <p className="text-purple-300 text-sm mt-2">Click "Add Activity" to get started</p>
                </div>
              ) : (
                activities.map((activity, index) => (
                  <div
                    key={activity.id}
                    className="bg-white/5 backdrop-blur-lg rounded-xl p-5 border border-white/10 hover:border-primary-400/50 transition-all duration-300 hover:scale-[1.02] hover:shadow-lg hover:shadow-primary-500/20 group animate-slide-in-right opacity-0"
                    style={{ animationDelay: `${index * 100}ms`, animationFillMode: 'forwards' }}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <h3 className="text-white font-semibold text-lg mb-1 group-hover:text-primary-200 transition-colors">
                          {activity.title}
                        </h3>
                        <div className="flex items-center gap-4 text-sm">
                          <span className="inline-flex items-center px-3 py-1 rounded-full bg-primary-500/20 text-primary-200 border border-primary-400/30">
                            {activity.category}
                          </span>
                          <span className="text-purple-300">{activity.duration} minutes</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleEdit(activity)}
                          className="p-2.5 bg-white/10 hover:bg-primary-500/20 rounded-lg transition-all duration-300 border border-white/20 hover:border-primary-400/50 hover:scale-110"
                        >
                          <Edit2 className="w-4 h-4 text-purple-200" />
                        </button>
                        <button
                          onClick={() => handleDelete(activity.id)}
                          className="p-2.5 bg-white/10 hover:bg-red-500/20 rounded-lg transition-all duration-300 border border-white/20 hover:border-red-400/50 hover:scale-110"
                        >
                          <Trash2 className="w-4 h-4 text-purple-200" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </main>
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fade-in-up">
          <div className={`bg-gradient-to-br from-purple-900/95 to-fuchsia-900/95 backdrop-blur-xl rounded-2xl p-8 max-w-md w-full border border-white/20 shadow-2xl animate-scale-in ${shake ? 'animate-shake' : ''}`}>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-white">
                {editingActivity ? "Edit Activity" : "Add Activity"}
              </h2>
              <button
                onClick={() => {
                  setIsModalOpen(false);
                  setEditingActivity(null);
                  setError("");
                }}
                className="p-2 bg-white/10 hover:bg-white/20 rounded-lg transition-all duration-300 border border-white/20 hover:scale-110"
              >
                <X className="w-5 h-5 text-purple-200" />
              </button>
            </div>

            {error && (
              <div className="mb-4 p-4 bg-red-500/20 border border-red-400/50 rounded-lg text-red-200 text-sm animate-shake">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block text-purple-200 text-sm font-medium mb-2">Title</label>
                <input
                  type="text"
                  required
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="w-full bg-white/10 backdrop-blur-sm text-white px-4 py-3 rounded-xl border border-white/20 focus:border-primary-400 focus:outline-none focus:ring-2 focus:ring-primary-400/50 transition-all duration-300"
                  placeholder="e.g., Morning workout"
                />
              </div>

              <div>
                <label className="block text-purple-200 text-sm font-medium mb-2">Category</label>
                <select
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  className="w-full bg-white/10 backdrop-blur-sm text-white px-4 py-3 rounded-xl border border-white/20 focus:border-primary-400 focus:outline-none focus:ring-2 focus:ring-primary-400/50 transition-all duration-300"
                >
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat} className="bg-purple-900 text-white">
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-purple-200 text-sm font-medium mb-2">
                  Duration (minutes)
                </label>
                <input
                  type="number"
                  required
                  min="1"
                  value={formData.duration}
                  onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
                  className="w-full bg-white/10 backdrop-blur-sm text-white px-4 py-3 rounded-xl border border-white/20 focus:border-primary-400 focus:outline-none focus:ring-2 focus:ring-primary-400/50 transition-all duration-300"
                  placeholder="e.g., 60"
                />
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setIsModalOpen(false);
                    setEditingActivity(null);
                    setError("");
                  }}
                  className="flex-1 bg-white/10 hover:bg-white/20 text-white px-6 py-3 rounded-xl font-semibold transition-all duration-300 border border-white/20 hover:scale-105"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-gradient-to-r from-primary-500 to-accent-500 hover:from-primary-600 hover:to-accent-600 text-white px-6 py-3 rounded-xl font-semibold transition-all duration-300 shadow-lg hover:shadow-primary-500/50 hover:scale-105"
                >
                  {editingActivity ? "Update" : "Add"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
