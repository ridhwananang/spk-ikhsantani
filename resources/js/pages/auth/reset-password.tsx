import { Form, Head } from '@inertiajs/react';
import { ArrowRight, Lock, Mail } from 'lucide-react';
import InputError from '@/components/input-error';
import { luxuryStyles } from '@/components/luxury-ui';
import PasswordInput from '@/components/password-input';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import { update } from '@/routes/password';

type Props = {
    token: string;
    email: string;
    passwordRules: string;
};

export default function ResetPassword({ token, email, passwordRules }: Props) {
    return (
        <>
            <Head title="Atur Ulang Kata Sandi" />

            <Form
                {...update.form()}
                transform={(data) => ({ ...data, token, email })}
                resetOnSuccess={['password', 'password_confirmation']}
            >
                {({ processing, errors }) => (
                    <div className="grid gap-4">
                        <div className="grid gap-2">
                            <Label
                                htmlFor="email"
                                className="text-[13px] font-medium text-[#2A322E] dark:text-[#DFDBD0]"
                            >
                                Alamat Email
                            </Label>
                            <div className="relative">
                                <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-[#878E89] dark:text-[#78817B]">
                                    <Mail className="size-4" />
                                </span>
                                <Input
                                    id="email"
                                    type="email"
                                    name="email"
                                    autoComplete="email"
                                    value={email}
                                    className={`pl-10 opacity-85 ${luxuryStyles.authInput}`}
                                    readOnly
                                />
                            </div>
                            <InputError message={errors.email} />
                        </div>

                        <div className="grid gap-2">
                            <Label
                                htmlFor="password"
                                className="text-[13px] font-medium text-[#2A322E] dark:text-[#DFDBD0]"
                            >
                                Kata Sandi Baru
                            </Label>
                            <PasswordInput
                                id="password"
                                name="password"
                                autoComplete="new-password"
                                className={luxuryStyles.authInput}
                                autoFocus
                                placeholder="Masukkan kata sandi baru"
                                leadingIcon={<Lock className="size-4" />}
                                passwordrules={passwordRules}
                            />
                            <InputError message={errors.password} />
                        </div>

                        <div className="grid gap-2">
                            <Label
                                htmlFor="password_confirmation"
                                className="text-[13px] font-medium text-[#2A322E] dark:text-[#DFDBD0]"
                            >
                                Konfirmasi Kata Sandi
                            </Label>
                            <PasswordInput
                                id="password_confirmation"
                                name="password_confirmation"
                                autoComplete="new-password"
                                className={luxuryStyles.authInput}
                                placeholder="Ulangi kata sandi baru"
                                leadingIcon={<Lock className="size-4" />}
                                passwordrules={passwordRules}
                            />
                            <InputError
                                message={errors.password_confirmation}
                            />
                        </div>

                        <Button
                            type="submit"
                            className={`${luxuryStyles.primaryBtn} group mt-1 h-10 w-full cursor-pointer text-sm`}
                            disabled={processing}
                            data-test="reset-password-button"
                        >
                            {processing ? (
                                <>
                                    <Spinner className="size-4" />
                                    <span>Menyimpan kata sandi...</span>
                                </>
                            ) : (
                                <>
                                    <span>Simpan Kata Sandi Baru</span>
                                    <ArrowRight className="size-4 transition-transform duration-200 group-hover:translate-x-0.5" />
                                </>
                            )}
                        </Button>
                    </div>
                )}
            </Form>
        </>
    );
}

ResetPassword.layout = {
    title: 'Atur ulang kata sandi',
    description: 'Silakan masukkan kata sandi baru untuk akun toko Anda.',
};
