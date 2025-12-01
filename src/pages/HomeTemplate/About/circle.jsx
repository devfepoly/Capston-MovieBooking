import { useMagicColor } from "./useMagicColor";

export default function Circle() {
  const color = useMagicColor();
  return (
    <div className="w-20 h-20 rounded-full" style={{ backgroundColor: color }}>
      circle
    </div>
  );
}
