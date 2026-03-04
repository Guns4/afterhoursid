"use client";

import { useState } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  Legend,
} from "recharts";
import { Star, TrendingUp, MessageCircle, Users, Calendar } from "lucide-react";

interface VenueData {
  id: string;
  name: string;
  averageRating: number;
  reviewCount: number;
}

interface ReviewData {
  id: string;
  rating: number;
  comment: string | null;
  sentimentEmoji: string | null;
  venueId: string;
  createdAt: string;
  user: {
    name: string | null;
    username: string | null;
    image: string | null;
  };
}

interface AnalyticsData {
  venues: VenueData[];
  sentiment: {
    amazing: number;
    great: number;
    good: number;
    okay: number;
    poor: number;
  };
  trendData: {
    month: string;
    average: number;
    count: number;
  }[];
  recentReviews: ReviewData[];
  totalReviews: number;
}

interface AnalyticsClientProps {
  initialData: AnalyticsData | null;
}

const COLORS = ["#10B981", "#34D399", "#FBBF24", "#F97316", "#EF4444"];

export function AnalyticsClient({ initialData }: AnalyticsClientProps) {
  const [selectedVenue, setSelectedVenue] = useState<string>("all");

  if (!initialData) {
    return (
      <div className="bg-gray-800/50 rounded-xl p-8 text-center">
        <p className="text-gray-400">No venues found. Create your first venue to see analytics.</p>
      </div>
    );
  }

  const { venues, sentiment, trendData, recentReviews, totalReviews } = initialData;

  // Prepare sentiment data for pie chart
  const sentimentData = [
    { name: "Amazing (5★)", value: sentiment.amazing, color: "#10B981" },
    { name: "Great (4★)", value: sentiment.great, color: "#34D399" },
    { name: "Good (3★)", value: sentiment.good, color: "#FBBF24" },
    { name: "Okay (2★)", value: sentiment.okay, color: "#F97316" },
    { name: "Poor (1★)", value: sentiment.poor, color: "#EF4444" },
  ].filter((d) => d.value > 0);

  // Calculate average rating
  const avgRating =
    sentiment.amazing * 5 +
    sentiment.great * 4 +
    sentiment.good * 3 +
    sentiment.okay * 2 +
    sentiment.poor * 1;
  const calculatedAvg = totalReviews > 0 ? (avgRating / totalReviews).toFixed(1) : "0";

  // Filter reviews by venue if selected
  const filteredReviews =
    selectedVenue === "all"
      ? recentReviews
      : recentReviews.filter((r) => r.venueId === selectedVenue);

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-gradient-to-br from-purple-600/20 to-pink-600/20 rounded-xl p-6 border border-purple-500/30">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-purple-500/20 rounded-lg">
              <Star className="w-6 h-6 text-purple-400" />
            </div>
            <div>
              <p className="text-gray-400 text-sm">Average Rating</p>
              <p className="text-2xl font-bold text-white">{calculatedAvg}</p>
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-pink-600/20 to-red-600/20 rounded-xl p-6 border border-pink-500/30">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-pink-500/20 rounded-lg">
              <MessageCircle className="w-6 h-6 text-pink-400" />
            </div>
            <div>
              <p className="text-gray-400 text-sm">Total Reviews</p>
              <p className="text-2xl font-bold text-white">{totalReviews}</p>
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-emerald-600/20 to-teal-600/20 rounded-xl p-6 border border-emerald-500/30">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-emerald-500/20 rounded-lg">
              <TrendingUp className="w-6 h-6 text-emerald-400" />
            </div>
            <div>
              <p className="text-gray-400 text-sm">Monthly Trend</p>
              <p className="text-2xl font-bold text-white">
                {trendData.length > 0 ? trendData[trendData.length - 1]?.average.toFixed(1) : "0"}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-amber-600/20 to-orange-600/20 rounded-xl p-6 border border-amber-500/30">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-amber-500/20 rounded-lg">
              <Users className="w-6 h-6 text-amber-400" />
            </div>
            <div>
              <p className="text-gray-400 text-sm">Your Venues</p>
              <p className="text-2xl font-bold text-white">{venues.length}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Sentiment Pie Chart */}
        <div className="bg-gray-800/50 rounded-xl p-6 border border-gray-700">
          <h3 className="text-lg font-semibold text-white mb-4">Sentiment Distribution</h3>
          {sentimentData.length > 0 ? (
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie
                  data={sentimentData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                  label={({ name, percent }) => `${name} ${((percent ?? 0) * 100).toFixed(0)}%`}
                >
                  {sentimentData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ backgroundColor: "#1F2937", border: "none", borderRadius: "8px" }}
                  itemStyle={{ color: "#fff" }}
                />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-[250px] flex items-center justify-center text-gray-500">
              No review data yet
            </div>
          )}
        </div>

        {/* Rating Trend Line Chart */}
        <div className="bg-gray-800/50 rounded-xl p-6 border border-gray-700">
          <h3 className="text-lg font-semibold text-white mb-4">Rating Trend (Last 12 Months)</h3>
          {trendData.length > 0 ? (
            <ResponsiveContainer width="100%" height={250}>
              <LineChart data={trendData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                <XAxis
                  dataKey="month"
                  stroke="#9CA3AF"
                  fontSize={12}
                  tickFormatter={(value) => value.slice(5)}
                />
                <YAxis stroke="#9CA3AF" fontSize={12} domain={[0, 5]} />
                <Tooltip
                  contentStyle={{ backgroundColor: "#1F2937", border: "none", borderRadius: "8px" }}
                  itemStyle={{ color: "#fff" }}
                />
                <Line
                  type="monotone"
                  dataKey="average"
                  stroke="#8B5CF6"
                  strokeWidth={2}
                  dot={{ fill: "#8B5CF6", strokeWidth: 2 }}
                  name="Average Rating"
                />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-[250px] flex items-center justify-center text-gray-500">
              No trend data available
            </div>
          )}
        </div>
      </div>

      {/* Reviews Bar Chart */}
      <div className="bg-gray-800/50 rounded-xl p-6 border border-gray-700">
        <h3 className="text-lg font-semibold text-white mb-4">Reviews per Month</h3>
        {trendData.length > 0 ? (
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={trendData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
              <XAxis
                dataKey="month"
                stroke="#9CA3AF"
                fontSize={12}
                tickFormatter={(value) => value.slice(5)}
              />
              <YAxis stroke="#9CA3AF" fontSize={12} />
              <Tooltip
                contentStyle={{ backgroundColor: "#1F2937", border: "none", borderRadius: "8px" }}
                itemStyle={{ color: "#fff" }}
              />
              <Bar dataKey="count" fill="#8B5CF6" radius={[4, 4, 0, 0]} name="Reviews" />
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <div className="h-[200px] flex items-center justify-center text-gray-500">
            No review data yet
          </div>
        )}
      </div>

      {/* Recent Reviews */}
      <div className="bg-gray-800/50 rounded-xl p-6 border border-gray-700">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-white">Recent Reviews</h3>
          {venues.length > 1 && (
            <select
              value={selectedVenue}
              onChange={(e) => setSelectedVenue(e.target.value)}
              className="bg-gray-700 text-white px-3 py-2 rounded-lg text-sm border border-gray-600"
            >
              <option value="all">All Venues</option>
              {venues.map((venue) => (
                <option key={venue.id} value={venue.id}>
                  {venue.name}
                </option>
              ))}
            </select>
          )}
        </div>

        {filteredReviews.length > 0 ? (
          <div className="space-y-4 max-h-[400px] overflow-y-auto">
            {filteredReviews.map((review) => (
              <div
                key={review.id}
                className="bg-gray-700/30 rounded-lg p-4 border border-gray-600/50"
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-white font-bold">
                      {review.user.name?.[0] || review.user.username?.[0] || "?"}
                    </div>
                    <div>
                      <p className="text-white font-medium">
                        {review.user.name || review.user.username || "Anonymous"}
                      </p>
                      <div className="flex items-center gap-1">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star
                            key={i}
                            className={`w-3 h-3 ${
                              i < review.rating ? "text-yellow-400 fill-yellow-400" : "text-gray-500"
                            }`}
                          />
                        ))}
                        {review.sentimentEmoji && (
                          <span className="ml-1 text-lg">{review.sentimentEmoji}</span>
                        )}
                      </div>
                    </div>
                  </div>
                  <span className="text-gray-500 text-sm">
                    <Calendar className="w-3 h-3 inline mr-1" />
                    {new Date(review.createdAt).toLocaleDateString("id-ID", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}
                  </span>
                </div>
                {review.comment && (
                  <p className="text-gray-300 mt-2 text-sm">{review.comment}</p>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="text-gray-500 text-center py-8">No reviews yet</div>
        )}
      </div>
    </div>
  );
}
