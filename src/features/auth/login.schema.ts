import { z } from "zod";

export const loginSchema = z.object({
  username: z
    .string()
    .min(3, "Kullanıcı adı en az 3 karakter olmalıdır.")
    .max(32, "Kullanıcı adı en fazla 32 karakter olabilir.")
    .regex(
      /^[A-Za-z0-9_.]+$/,
      "Kullanıcı adı yalnızca harf, rakam, nokta ve alt çizgi içerebilir.",
    ),
  password: z.string().min(8, "Şifre en az 8 karakter olmalıdır."),
  remember: z.boolean(),
});

export type LoginFormValues = z.infer<typeof loginSchema>;
