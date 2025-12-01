import { useState, useEffect } from "react";

const useMagicColor = () => {
  const [color, setColor] = useState("red");

  useEffect(() => {
    const interval = setInterval(() => {
      // random color
      const color = Math.floor(Math.random() * 999999);
      setColor(`#${color}`);
    }, 1000);

    return () => {
      clearInterval(interval);
    };
  }, []);

  return color;
};

export { useMagicColor };
