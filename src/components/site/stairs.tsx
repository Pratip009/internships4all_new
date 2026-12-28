/** The rising steps from the brand, used on blue bands. */
export function Stairs() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0">
      <i className="absolute bottom-0 right-0 h-[70%] w-[5%] bg-[#3361F0]" />
      <i className="absolute bottom-0 right-[5%] h-1/2 w-[5%] bg-[#3361F0]" />
      <i className="absolute bottom-0 right-[10%] h-[30%] w-[5%] bg-[#3361F0]" />
    </div>
  );
}
