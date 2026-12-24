"use client";
import { MotionConfig } from "framer-motion";
import type { ReactNode } from "react";

/** Respeta "reducir movimiento" del sistema en todas las animaciones */
export const Movimiento = ({ children }: { children: ReactNode }) => <MotionConfig reducedMotion="user">{children}</MotionConfig>;
