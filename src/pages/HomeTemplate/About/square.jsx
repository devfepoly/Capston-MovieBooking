import { useMagicColor } from "./useMagicColor";

export default function Square() {
  const color = useMagicColor();
  return (
    <div className="w-20 h-20" style={{ backgroundColor: color }}>
      square
    </div>
  );
}
