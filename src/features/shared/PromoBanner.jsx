const PromoBanner = () => {
  return (
    <div className="hidden sm:flex relative isolate items-center gap-x-6 overflow-hidden bg-[#1a1a1a] px-6 py-[2px] after:pointer-events-none after:absolute after:inset-x-0 after:bottom-0 after:h-px after:bg-white/10 sm:px-3.5 sm:before:flex-1">
      <style>{`
        @keyframes marquee {
          0% { transform: translateX(-50%); }
          100% { transform: translateX(0); }
        }
      `}</style>

      <div className="flex w-full items-center gap-x-4 gap-y-2">
        <div className="relative flex-1 overflow-hidden h-6 flex items-center">
          <div
            className="flex items-center gap-[188px] whitespace-nowrap text-sm/6 text-gray-100"
            style={{
              animation: "marquee 53s linear infinite",
              willChange: "transform",
            }}
          >
            {/* Primer conjunto de mensajes */}
            <span>
              <strong className="font-semibold">Instalación incluida</strong>
              <svg
                viewBox="0 0 2 2"
                aria-hidden="true"
                className="mx-2 inline size-0.5 fill-current"
              >
                <circle r={1} cx={1} cy={1} />
              </svg>
              En todas tus compras de llantas, la instalación es sin costo adicional.
            </span>
            <span>
              <strong className="font-semibold">Instalación incluida</strong>
              <svg
                viewBox="0 0 2 2"
                aria-hidden="true"
                className="mx-2 inline size-0.5 fill-current"
              >
                <circle r={1} cx={1} cy={1} />
              </svg>
              Agenda tu cita y te instalamos tus llantas sin costo adicional.
            </span>
            <span>
              <strong className="font-semibold">Instalación incluida</strong>
              <svg
                viewBox="0 0 2 2"
                aria-hidden="true"
                className="mx-2 inline size-0.5 fill-current"
              >
                <circle r={1} cx={1} cy={1} />
              </svg>
              ¡Todas nuestras llantas incluyen instalación profesional gratuita!
            </span>

            {/* Duplicado para crear el efecto infinito */}
            <span>
              <strong className="font-semibold">Instalación incluida</strong>
              <svg
                viewBox="0 0 2 2"
                aria-hidden="true"
                className="mx-2 inline size-0.5 fill-current"
              >
                <circle r={1} cx={1} cy={1} />
              </svg>
              En todas tus compras de llantas, la instalación es sin costo adicional.
            </span>
            <span>
              <strong className="font-semibold">Instalación incluida</strong>
              <svg
                viewBox="0 0 2 2"
                aria-hidden="true"
                className="mx-2 inline size-0.5 fill-current"
              >
                <circle r={1} cx={1} cy={1} />
              </svg>
              Agenda tu cita y te instalamos tus llantas sin costo adicional.
            </span>
            <span>
              <strong className="font-semibold">Instalación incluida</strong>
              <svg
                viewBox="0 0 2 2"
                aria-hidden="true"
                className="mx-2 inline size-0.5 fill-current"
              >
                <circle r={1} cx={1} cy={1} />
              </svg>
              ¡Todas nuestras llantas incluyen instalación profesional gratuita!
            </span>
          </div>
        </div>


      </div>
    </div>
  );
};

export default PromoBanner;
