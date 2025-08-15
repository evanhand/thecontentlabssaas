import React from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
  Filler
} from 'chart.js';
import { Line } from 'react-chartjs-2';
import { Instagram, Facebook, Youtube, TrendingUp } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '../../lib/supabase';

// Register Chart.js components
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
  Filler
);

const PLATFORMS = [
  { id: 'tiktok', label: 'TikTok', icon: TrendingUp },
  { id: 'instagram', label: 'Instagram', icon: Instagram },
  { id: 'facebook', label: 'Facebook', icon: Facebook },
  { id: 'youtube', label: 'YouTube', icon: Youtube },
];

interface PlatformGrowthCardProps {
  platform: string;
  clientId: string;
  starting: number;
  current: number;
  followerChange: number;
}

export function PlatformGrowthCard({ platform, clientId, starting, current, followerChange }: PlatformGrowthCardProps) {
  const Icon = platform === 'instagram' ? Instagram :
               platform === 'facebook' ? Facebook :
               platform === 'youtube' ? Youtube :
               TrendingUp;

  // Fetch actual data points for this platform
  const { data: platformData } = useQuery({
    queryKey: ['platform-stats', clientId, platform],
    queryFn: async () => {
      const { data } = await supabase
        .from('social_media_stats')
        .select('period, follower_count')
        .eq('client_id', clientId)
        .eq('platform', platform)
        .order('period');
      return data;
    }
  });

  // Transform data into points for the chart
  const dataPoints = React.useMemo(() => {
    if (!platformData) return [];
    
    const points = [];
    const periodOrder = ['starting', 'month_1', 'month_2', 'final'];
    
    // Create a map of period to follower count
    const periodMap = platformData.reduce((acc, item) => {
      acc[item.period] = item.follower_count;
      return acc;
    }, {} as Record<string, number>);
    
    // Ensure we have all points in correct order
    for (const period of periodOrder) {
      if (period === 'starting') {
        points.push(starting);
      } else if (period === 'final') {
        points.push(current);
      } else {
        points.push(periodMap[period] || null);
      }
    }
    
    return points;
  }, [platformData, starting, current]);

  const color = platform === 'tiktok' ? '#ff0050' :
                platform === 'instagram' ? '#E1306C' :
                platform === 'facebook' ? '#4267B2' :
                '#FF0000';

  // Platform-specific gradients
  const gradientStart = platform === 'tiktok' ? 'from-pink-50' :
                        platform === 'instagram' ? 'from-purple-50' :
                        platform === 'facebook' ? 'from-blue-50' :
                        'from-red-50';
                        
  const gradientEnd = platform === 'tiktok' ? 'to-pink-100/30' :
                      platform === 'instagram' ? 'to-purple-100/30' :
                      platform === 'facebook' ? 'to-blue-100/30' :
                      'to-red-100/30';

  const data = {
    labels: ['Starting', 'Month 1', 'Month 2', 'Final'],
    datasets: [{
      data: dataPoints,
      borderColor: (context) => {
        const ctx = context.chart.ctx;
        const gradient = ctx.createLinearGradient(0, 0, 400, 0);
        gradient.addColorStop(0, color);
        gradient.addColorStop(1, `${color}CC`);
        return gradient;
      },
      backgroundColor: (context) => {
        const ctx = context.chart.ctx;
        const gradient = ctx.createLinearGradient(0, 0, 0, 200);
        gradient.addColorStop(0, `${color}40`);
        gradient.addColorStop(1, `${color}08`);
        return gradient;
      },
      fill: true,
      tension: 0.5,
      borderWidth: 3,
      pointRadius: 5,
      pointHoverRadius: 8,
      pointBackgroundColor: 'white',
      pointBorderColor: color,
      pointBorderWidth: 2,
      borderDash: platform === 'tiktok' ? [] : platform === 'instagram' ? [] : platform === 'facebook' ? [] : [],
      borderJoinStyle: 'round'
    }]
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    layout: {
      padding: {
        left: 0,
        right: 0,
        top: 5,
        bottom: 5
      }
    },
    plugins: {
      legend: {
        display: false
      },
      tooltip: {
        enabled: true,
        mode: 'nearest' as const,
        intersect: false,
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        padding: 8,
        titleFont: {
          size: 13,
          weight: '600'
        },
        titleColor: 'rgba(255, 255, 255, 0.95)',
        cornerRadius: 6,
        bodyFont: {
          size: 12,
          weight: '400'
        },
        bodyColor: 'rgba(255, 255, 255, 0.8)',
        displayColors: true,
        boxWidth: 8,
        boxHeight: 8,
        usePointStyle: true,
        caretSize: 6,
        caretPadding: 8,
        callbacks: {
          label: function(context: any) {
            return new Intl.NumberFormat().format(context.parsed.y);
          },
          title: function() {
            return '';
          }
        }
      }
    },
    scales: {
      y: {
        type: 'linear' as const,
        display: false,
        beginAtZero: false,
        min: Math.min(starting, current) - Math.abs(followerChange * 0.1), // Dynamic padding
        max: Math.max(starting, current) + Math.abs(followerChange * 0.1), // Dynamic padding
        grace: '5%'
      },
      x: {
        display: false
      }
    },
    elements: {
      line: {
        tension: 0.4 // Smoother curve
      }
    }
  };

  // Format numbers with K/M suffix
  const formatCompactNumber = (num: number) => {
    if (Math.abs(num) >= 1000000) {
      return (Math.sign(num) * (Math.abs(num) / 1000000)).toFixed(1) + 'M';
    }
    if (Math.abs(num) >= 1000) {
      return (Math.sign(num) * (Math.abs(num) / 1000)).toFixed(1) + 'K';
    }
    return new Intl.NumberFormat().format(num);
  };

  return (
    <div className={`bg-white rounded-lg shadow-sm border border-gray-200 p-4 hover:shadow-md transition-all duration-300 group`}>
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center space-x-2">
          <div className={`p-2 rounded-lg ${platform === 'tiktok' ? 'bg-pink-100' : platform === 'instagram' ? 'bg-purple-100' : platform === 'facebook' ? 'bg-blue-100' : 'bg-red-100'} group-hover:scale-110 transition-transform duration-300`}>
            <Icon className="h-5 w-5" style={{ color: color + 'CC' }} />
          </div>
          <span className="text-sm font-medium capitalize text-gray-900">{platform}</span>
        </div>
        <span className={`
          text-xs font-medium px-2.5 py-1 rounded-full
          ${followerChange > 0 ? 'bg-green-100 text-green-800' : 
            followerChange < 0 ? 'bg-red-100 text-red-800' : 
            'bg-gray-100 text-gray-800'}
        `}>
          {followerChange > 0 ? '+' : ''}{formatCompactNumber(followerChange)}
        </span>
      </div>

      <div className="h-20 mt-3 bg-gray-50 rounded-lg p-2 border border-gray-200">
        <div className="relative w-full h-full">
          <Line data={data} options={options} />
        </div>
      </div>

      <div className="mt-3 flex items-center justify-between text-xs text-gray-500 bg-white p-2 rounded-lg border border-gray-200">
        <div className="flex flex-col items-center">
          <span className="text-gray-400 mb-1 text-[10px] uppercase tracking-wider font-medium">Starting</span>
          <span className="font-bold text-gray-800">{formatCompactNumber(starting)}</span>
        </div>
        <div className="h-8 w-px bg-gray-200"></div>
        <div className="flex flex-col items-center">
          <span className="text-gray-400 mb-1 text-[10px] uppercase tracking-wider font-medium">Current</span>
          <span className="font-bold text-gray-800">{formatCompactNumber(current)}</span>
        </div>
      </div>
    </div>
  );
}