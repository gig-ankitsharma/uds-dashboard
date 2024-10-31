import React from "react";

import "./lib.css";

interface LIB_TYPE {
  id: number;
  name: string;
}

export function Lib({ name, id }: LIB_TYPE) {
  return (
    <section className="flex lsq-unified-dashboard">
      <ul>
        <li>icon</li>
        <li>
          <ul className="flex">
            <li>Name: {name}</li>
            <li>Id: {id}</li>
          </ul>
        </li>
      </ul>
    </section>
  );
}
