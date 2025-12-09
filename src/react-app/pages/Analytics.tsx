import { useState, useEffect } from "react";
import { useAuth } from "@getmocha/users-service/react";
import { useNavigate, Link } from "react-router";
import { Clock, ArrowLeft, TrendingUp, Calendar, PieChart } from "lucide-react";
import { PieChart as RechartsPie, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts";

interface Activity {
  id: number;
  title: string;
  category: string;
  duration: number;
  date: string;
}

interface CategoryData {
  name: string;
  value: number;
  color: string;
}

const CATEGORY_COLORS: Record<string, string> = {
  Work: "#a855f7",
  Exercise: "#d946ef",
  Learning: "#c084fc",
  Leisure: "#e879f9",
  Sleep: "#9333ea",
  Other: "#f0abfc",
};

export default function AnalyticsPage() {
  const navigate = useNavigate();
  const { user, isPending } = useAuth();
  const [activities, setActivities] = useState<Activity[]>([]);
  const [dateRange, setDateRange] = useState({
    start: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
    end: new Date().toISOString().split("T")[0],
  });

  useEffect(() => {
    if (!isPending && !user) {
      navigate("/");
    }
  }, [user, isPending, navigate]);

  useEffect(() => {
    if (user) {
      fetchActivities();
    }
  }, [user, dateRange]);

  const fetchActivities = async () => {
    try {
      const response = await fetch(
        `/api/activities?start_date=${dateRange.start}&end_date=${dateRange.end}`,
        { credentials: "include" }
      );
      if (response.ok) {
        const data = await response.json();
        setActivities(data.activities);
      }
    } catch (err) {
      console.error("Failed to fetch activities:", err);
    }
  };

  const categoryData: CategoryData[] = Object.entries(
    activities.reduce((acc, activity) => {
      acc[activity.category] = (acc[activity.category] || 0) + activity.duration;
      return acc;
    }, {} as Record<string, number>)
  )
    .map(([name, value]) => ({
      name,
      value,
      color: CATEGORY_COLORS[name] || "#f0abfc",
    }))
    .sort((a, b) => b.value - a.value);

  const dailyData = Object.entries(
    activities.reduce((acc, activity) => {
      acc[activity.date] = (acc[activity.date] || 0) + activity.duration;
      return acc;
    }, {} as Record<string, number>)
  )
    .map(([date, minutes]) => ({ date, minutes }))
    .sort((a, b) => a.date.localeCompare(b.date));

  const totalMinutes = activities.reduce((sum, activity) => sum + activity.duration, 0);
  const avgMinutesPerDay = dailyData.length > 0 ? Math.round(totalMinutes / dailyData.length) : 0;
  const mostProductiveDay =
    dailyData.length > 0
      ? dailyData.reduce((max, day) => (day.minutes > max.minutes ? day : max), dailyData[0])
      : null;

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
        <div className="absolute top-40 left-20 w-96 h-96 bg-primary-500/20 rounded-full mix-blend-multiply filter blur-3xl opacity-70 animate-blob"></div>
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-accent-500/20 rounded-full mix-blend-multiply filter blur-3xl opacity-70 animate-blob-slow [animation-delay:2s]"></div>
      </div>

      <div className="relative z-10 min-h-screen flex flex-col">
        {/* Header */}
        <header className="bg-white/5 backdrop-blur-lg border-b border-white/10 sticky top-0 z-50 animate-fade-in-down">
          <div className="container mx-auto px-6 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <Link
                  to="/dashboard"
                  className="p-2.5 bg-white/10 hover:bg-white/20 rounded-lg transition-all duration-300 border border-white/20 hover:border-primary-400/50 hover:scale-110"
                >
                  <ArrowLeft className="w-5 h-5 text-purple-200" />
                </Link>
                <div className="flex items-center space-x-3">
                  <div className="bg-gradient-to-br from-primary-400 to-accent-500 p-2.5 rounded-xl shadow-lg animate-float">
                    <PieChart className="w-6 h-6 text-white" />
                  </div>
                  <span className="text-2xl font-bold bg-gradient-to-r from-primary-200 to-accent-200 bg-clip-text text-transparent">
                    Analytics
                  </span>
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-1 container mx-auto px-6 py-8">
          <div className="max-w-6xl mx-auto">
            {/* Date Range Selector */}
            <div className="bg-white/5 backdrop-blur-lg rounded-2xl p-6 border border-white/10 mb-8 animate-fade-in-up opacity-0 [animation-delay:200ms]">
              <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center">
                <Calendar className="w-5 h-5 text-primary-300" />
                <div className="flex flex-col sm:flex-row gap-4 flex-1">
                  <div className="flex-1">
                    <label className="block text-purple-200 text-sm mb-2">Start Date</label>
                    <input
                      type="date"
                      value={dateRange.start}
                      onChange={(e) => setDateRange({ ...dateRange, start: e.target.value })}
                      max={dateRange.end}
                      className="w-full bg-white/10 backdrop-blur-sm text-white px-4 py-2.5 rounded-xl border border-white/20 focus:border-primary-400 focus:outline-none focus:ring-2 focus:ring-primary-400/50 transition-all duration-300 hover:bg-white/15"
                    />
                  </div>
                  <div className="flex-1">
                    <label className="block text-purple-200 text-sm mb-2">End Date</label>
                    <input
                      type="date"
                      value={dateRange.end}
                      onChange={(e) => setDateRange({ ...dateRange, end: e.target.value })}
                      min={dateRange.start}
                      max={new Date().toISOString().split("T")[0]}
                      className="w-full bg-white/10 backdrop-blur-sm text-white px-4 py-2.5 rounded-xl border border-white/20 focus:border-primary-400 focus:outline-none focus:ring-2 focus:ring-primary-400/50 transition-all duration-300 hover:bg-white/15"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Stats Cards */}
            <div className="grid md:grid-cols-3 gap-6 mb-8 animate-fade-in-up opacity-0 [animation-delay:400ms]">
              <div className="bg-white/5 backdrop-blur-lg rounded-2xl p-6 border border-white/10 hover:border-primary-400/50 transition-all duration-300 hover:scale-105 hover:shadow-xl hover:shadow-primary-500/20">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-purple-200 text-sm font-medium">Total Minutes</span>
                  <div className="bg-primary-500/20 p-2 rounded-lg">
                    <Clock className="w-4 h-4 text-primary-300" />
                  </div>
                </div>
                <div className="text-4xl font-bold text-white mb-1">{totalMinutes}</div>
                <div className="text-purple-300 text-sm">
                  {Math.floor(totalMinutes / 60)}h {totalMinutes % 60}m tracked
                </div>
              </div>

              <div className="bg-white/5 backdrop-blur-lg rounded-2xl p-6 border border-white/10 hover:border-accent-400/50 transition-all duration-300 hover:scale-105 hover:shadow-xl hover:shadow-accent-500/20">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-purple-200 text-sm font-medium">Daily Average</span>
                  <div className="bg-accent-500/20 p-2 rounded-lg">
                    <TrendingUp className="w-4 h-4 text-accent-300" />
                  </div>
                </div>
                <div className="text-4xl font-bold text-white mb-1">{avgMinutesPerDay}</div>
                <div className="text-purple-300 text-sm">minutes per day</div>
              </div>

              <div className="bg-white/5 backdrop-blur-lg rounded-2xl p-6 border border-white/10 hover:border-fuchsia-400/50 transition-all duration-300 hover:scale-105 hover:shadow-xl hover:shadow-fuchsia-500/20">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-purple-200 text-sm font-medium">Most Productive</span>
                  <div className="bg-fuchsia-500/20 p-2 rounded-lg">
                    <Calendar className="w-4 h-4 text-fuchsia-300" />
                  </div>
                </div>
                <div className="text-4xl font-bold text-white mb-1">
                  {mostProductiveDay?.minutes || 0}
                </div>
                <div className="text-purple-300 text-sm">
                  {mostProductiveDay
                    ? new Date(mostProductiveDay.date).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                      })
                    : "N/A"}
                </div>
              </div>
            </div>

            {/* Charts */}
            <div className="grid lg:grid-cols-2 gap-8 mb-8">
              {/* Category Distribution */}
              <div className="bg-white/5 backdrop-blur-lg rounded-2xl p-6 border border-white/10 hover:border-primary-400/50 transition-all duration-500 animate-scale-in opacity-0 [animation-delay:600ms]">
                <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
                  <div className="bg-primary-500/20 p-2 rounded-lg">
                    <PieChart className="w-5 h-5 text-primary-300" />
                  </div>
                  Category Distribution
                </h2>
                {categoryData.length > 0 ? (
                  <ResponsiveContainer width="100%" height={300}>
                    <RechartsPie>
                      <Pie
                        data={categoryData}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                        outerRadius={100}
                        fill="#8884d8"
                        dataKey="value"
                      >
                        {categoryData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "rgba(88, 28, 135, 0.95)",
                          border: "1px solid rgba(168, 85, 247, 0.3)",
                          borderRadius: "12px",
                          color: "#fff",
                        }}
                      />
                    </RechartsPie>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-[300px] flex items-center justify-center text-purple-300">
                    No data available
                  </div>
                )}
              </div>

              {/* Daily Trend */}
              <div className="bg-white/5 backdrop-blur-lg rounded-2xl p-6 border border-white/10 hover:border-accent-400/50 transition-all duration-500 animate-scale-in opacity-0 [animation-delay:800ms]">
                <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
                  <div className="bg-accent-500/20 p-2 rounded-lg">
                    <TrendingUp className="w-5 h-5 text-accent-300" />
                  </div>
                  Daily Trend
                </h2>
                {dailyData.length > 0 ? (
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={dailyData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(168, 85, 247, 0.1)" />
                      <XAxis
                        dataKey="date"
                        stroke="#d8b4fe"
                        tickFormatter={(date) =>
                          new Date(date).toLocaleDateString("en-US", {
                            month: "short",
                            day: "numeric",
                          })
                        }
                      />
                      <YAxis stroke="#d8b4fe" />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "rgba(88, 28, 135, 0.95)",
                          border: "1px solid rgba(217, 70, 239, 0.3)",
                          borderRadius: "12px",
                          color: "#fff",
                        }}
                        labelFormatter={(date) =>
                          new Date(date).toLocaleDateString("en-US", {
                            weekday: "short",
                            month: "short",
                            day: "numeric",
                          })
                        }
                      />
                      <Bar dataKey="minutes" fill="url(#colorGradient)" radius={[8, 8, 0, 0]} />
                      <defs>
                        <linearGradient id="colorGradient" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#a855f7" stopOpacity={1} />
                          <stop offset="100%" stopColor="#d946ef" stopOpacity={0.8} />
                        </linearGradient>
                      </defs>
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-[300px] flex items-center justify-center text-purple-300">
                    No data available
                  </div>
                )}
              </div>
            </div>

            {/* Category Breakdown Table */}
            <div className="bg-white/5 backdrop-blur-lg rounded-2xl p-6 border border-white/10 hover:border-fuchsia-400/50 transition-all duration-500 animate-fade-in-up opacity-0 [animation-delay:1000ms]">
              <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
                <div className="bg-fuchsia-500/20 p-2 rounded-lg">
                  <PieChart className="w-5 h-5 text-fuchsia-300" />
                </div>
                Category Breakdown
              </h2>
              {categoryData.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-white/10">
                        <th className="text-left py-3 px-4 text-purple-200 font-semibold">Category</th>
                        <th className="text-right py-3 px-4 text-purple-200 font-semibold">Minutes</th>
                        <th className="text-right py-3 px-4 text-purple-200 font-semibold">Hours</th>
                        <th className="text-right py-3 px-4 text-purple-200 font-semibold">Percentage</th>
                      </tr>
                    </thead>
                    <tbody>
                      {categoryData.map((category, index) => (
                        <tr
                          key={category.name}
                          className="border-b border-white/5 hover:bg-white/5 transition-all duration-300 animate-slide-in-right opacity-0"
                          style={{ animationDelay: `${(index + 10) * 100}ms`, animationFillMode: 'forwards' }}
                        >
                          <td className="py-4 px-4">
                            <div className="flex items-center gap-3">
                              <div
                                className="w-3 h-3 rounded-full shadow-lg"
                                style={{ backgroundColor: category.color, boxShadow: `0 0 10px ${category.color}` }}
                              ></div>
                              <span className="text-white font-medium">{category.name}</span>
                            </div>
                          </td>
                          <td className="text-right py-4 px-4 text-white font-semibold">
                            {category.value}
                          </td>
                          <td className="text-right py-4 px-4 text-purple-200">
                            {(category.value / 60).toFixed(1)}
                          </td>
                          <td className="text-right py-4 px-4">
                            <span className="inline-flex items-center px-3 py-1 rounded-full bg-primary-500/20 text-primary-200 border border-primary-400/30 font-semibold">
                              {((category.value / totalMinutes) * 100).toFixed(1)}%
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="text-center py-12 text-purple-300">No data available</div>
              )}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
