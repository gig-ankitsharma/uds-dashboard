interface INPUT_TYPE {
  callback: (e: React.FormEvent<HTMLInputElement>) => void;
}

export function Input({ callback }: INPUT_TYPE) {
  return (
    <input
      type="text"
      className="px-4 py-2 border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
      placeholder="Search"
      onChange={callback}
    />
  );
}
