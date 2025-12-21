"use client";
import { Camera } from "lucide-react";
import React from "react";

const RegisterHeader = () => {
  return (
    <div className="text-center mb-8">
      <div className="mx-auto h-16 w-16 bg-blue-600 rounded-full flex items-center justify-center mb-4">
        <Camera className="h-8 w-8 text-white" />
      </div>
      <h2 className="text-3xl font-bold text-gray-900">
        Bergabung dengan SobatKamera
      </h2>
      <p className="mt-2 text-gray-600">
        Daftar untuk mulai menyewa atau menyewakan kamera
      </p>
    </div>
  );
};

export default RegisterHeader;
