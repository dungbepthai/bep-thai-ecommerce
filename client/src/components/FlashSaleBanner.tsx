import { useState, useEffect } from "react";
import { Zap } from "lucide-react";

interface FlashSale {
  id: number;
  name: string;
  type: string;
  discountPercent: number;
  endDate: Date | string;
}

function useCountdown(endDate: Date | string) {
  const getTimeLeft = () => {
    const end = new Date(endDate).getTime();
    const now = Date.now();
    const diff = Math.max(0, end - now);
    return {
      hours: Math.floor(diff / 3600000),
      minutes: Math.floor((diff % 3600000) / 60000),
      seconds: Math.floor((diff % 60000) / 1000),
    };
  };
  const [timeLeft, setTimeLeft] = useState(getTimeLeft);
  useEffect(() => {
    const timer = setInterval(() => setTimeLeft(getTimeLeft()), 1000);
    return () => clearInterval(timer);
  }, [endDate]);
  return timeLeft;
}

export default function FlashSaleBanner({ flashSale }: { flashSale: FlashSale }) {
  const { hours, minutes, seconds } = useCountdown(flashSale.endDate);
  const pad = (n: number) => String(n).padStart(2, "0");

  return (
    <div className="bg-gradient-to-r from-orange-500 to-red-500 text-white">
      <div className="container py-2.5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Zap className="w-4 h-4 fill-yellow-300 text-yellow-300" />
            <span className="font-bold text-sm">{flashSale.name}</span>
            <span className="bg-white/20 text-white text-xs font-bold px-2 py-0.5 rounded">
              -{flashSale.discountPercent}%
            </span>
          </div>
          <div className="flex items-center gap-1 text-sm">
            <span className="text-white/80 text-xs">Kết thúc sau:</span>
            <span className="countdown-box">{pad(hours)}</span>
            <span className="font-bold">:</span>
            <span className="countdown-box">{pad(minutes)}</span>
            <span className="font-bold">:</span>
            <span className="countdown-box">{pad(seconds)}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
