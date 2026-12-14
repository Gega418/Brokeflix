import { useContext } from "react";
import { AuthContext } from "../context/AuthContext";

function AuthModal() {
  const { modal, closeModal } = useContext(AuthContext);

  if (!modal) return null;

  const isSuccess = modal.type === "success";

  return (
    <div
      onClick={closeModal}
      className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950 backdrop-blur-xs px-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-sm bg-zinc-900 border border-zinc-800 rounded-2xl p-6 text-center shadow-2xl space-y-4"
      >
        <div
          className={`mx-auto flex h-12 w-12 items-center justify-center rounded-full text-xl font-bold ${
            isSuccess
              ? "bg-emerald-500/15 text-emerald-400"
              : "bg-red-500/15 text-red-500"
          }`}
        >
          {isSuccess ? "✓" : "!"}
        </div>

        <h3 className="text-xl font-bold text-white">
          {isSuccess ? "Success" : "Notify"}
        </h3>

        <p className="text-sm text-zinc-300">
          {modal.message}
        </p>

        <button
          type="button"
          onClick={closeModal}
          className={`w-full py-2.5 rounded-lg text-sm font-semibold transition cursor-pointer ${
            isSuccess
              ? "bg-red-600 text-white hover:bg-red-700"
              : "bg-zinc-800 text-white hover:bg-zinc-700"
          }`}
        >
          OK
        </button>
      </div>
    </div>
  );
}

export default AuthModal;