import React from "react";
import { FiCheckCircle, FiMapPin, FiCreditCard } from "../../Assests/phosphorIcons";

const CheckoutSteps = ({ active }) => {
  const steps = [
    { id: 1, name: "Địa chỉ giao hàng", icon: FiMapPin },
    { id: 2, name: "Thanh toán", icon: FiCreditCard },
    { id: 3, name: "Hoàn tất đơn hàng", icon: FiCheckCircle },
  ];

  return (
    <div className="w-full flex justify-center py-4 bg-white shadow-sm border-b border-gray-100 mb-6">
      <div className="w-[92%] 800px:w-[65%] flex items-center justify-between relative">
        {steps.map((step, index) => {
          const Icon = step.icon;
          const isActive = active >= step.id;
          const isCurrent = active === step.id;

          return (
            <React.Fragment key={step.id}>
              <div className="flex items-center gap-2 z-10 bg-white px-2">
                <div
                  className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-sm transition-all duration-200 ${
                    isActive
                      ? "bg-[#ee4d2d] text-white shadow-md shadow-[#ee4d2d]/20"
                      : "bg-gray-100 text-gray-400 border border-gray-200"
                  }`}
                >
                  {active > step.id ? (
                    <FiCheckCircle size={18} />
                  ) : (
                    <span>{step.id}</span>
                  )}
                </div>
                <div className="hidden 600px:block">
                  <p
                    className={`text-xs font-semibold uppercase tracking-wider ${
                      isCurrent
                        ? "text-[#ee4d2d]"
                        : isActive
                        ? "text-gray-800"
                        : "text-gray-400"
                    }`}
                  >
                    {step.name}
                  </p>
                </div>
              </div>

              {index < steps.length - 1 && (
                <div className="flex-1 h-[2px] mx-2 bg-gray-200 relative overflow-hidden">
                  <div
                    className="h-full bg-[#ee4d2d] transition-all duration-300"
                    style={{ width: active > step.id ? "100%" : "0%" }}
                  />
                </div>
              )}
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
};

export default CheckoutSteps;