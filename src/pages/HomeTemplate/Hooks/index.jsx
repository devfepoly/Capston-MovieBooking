import { useState, useEffect, useMemo, useCallback } from "react";
import Child from "./child";
import Fruit from "./fruit";

export default function Hooks() {
  const [count, setCount] = useState(0);
  const [fruits, setFruits] = useState([
    { id: 1, name: "Apple" },
    { id: 2, name: "Banana" },
    { id: 3, name: "Orange" },
  ]);

  console.log("Hooks component rendered");

  const getListData = () => {
    console.log("Request toi server lay data");
  };

  useEffect(() => {
    console.log(
      "useEffect chay sau khi component render xong - và chạy 1 lần duy nhất - nếu mảng rỗng []"
    );
    getListData();
  }, []);

  const getListDataByCount = () => {
    console.log(`Request toi server lay data theo count: ${count}`);
  };

  useEffect(() => {
    console.log(
      `useEffect chay sau khi component render xong - và chạy lại mỗi khi count thay đổi`
    );
    getListDataByCount();
  }, [count]);

  useEffect(() => {
    const interval = setInterval(() => {
      console.log("Hello Cybersoft");
    }, 1000);

    return () => {
      // huỷ theo dõi interval
      clearInterval(interval);
      console.log(`Component destroy`);
    };
  }, []);

  const renderCountUp = () => {
    let i = 0;
    while (i < 1000) {
      i++;
    }

    console.log("Sau 1000 lần lặp => có dc số " + i);

    return i;
  };

  const memoizedCountUp = useMemo(() => renderCountUp(), []);

  const renderNoti = () => {
    console.log("renderNoti called");
  };

  const memoizedRenderNoti = useCallback(renderNoti, []);

  const handleDeleteFruit = (id) => {
    setFruits((prevFruits) => prevFruits.filter((fruit) => fruit.id !== id));
  };

  const memoizedHandleDeleteFruit = useCallback(handleDeleteFruit, []);

  return (
    <div>
      <h1>*Hooks</h1>
      <h2>Count: {count}</h2>
      <button onClick={() => setCount(count + 1)}>Increment</button>

      <h2>Count Up: {memoizedCountUp}</h2>
      <hr />
      <Child renderNoti={memoizedRenderNoti} />

      <hr />

      {fruits.map((fruit) => (
        <Fruit
          key={fruit.id}
          data={fruit}
          onDelete={memoizedHandleDeleteFruit}
        />
      ))}
    </div>
  );
}
