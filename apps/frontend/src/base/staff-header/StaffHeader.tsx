import logo from "../../assets/images/Logo.svg";
import { Button } from "../button/Button";
import { logout as logoutFunction } from "../../core/auth/auth.api";
import { useNavigate, NavLink } from "react-router-dom";
import logo from '../../assets/images/Logo.svg';
import { Link } from 'react-router-dom';

type StaffHeaderProps = {
    showUserInfo?: boolean;
    showCustomerLink?: boolean;
};

export function StaffHeader({
	showUserInfo = false,
	showCustomerLink = false,
}: StaffHeaderProps) {
  const navigate = useNavigate();
  
    const logout = async () => {
        try {
            await logoutFunction();
            navigate("/staff");
        } catch (error) {
            error instanceof Error
                ? error.message
                : "Något gick fel. Försök igen.";
        }
    };
	return (
		<header className='sticky top-0 z-30 w-full border-b border-border-strong bg-bg-staff-header'>
			<div
				className='
          mx-auto max-w-6xl 
          flex flex-row items-center justify-between gap-4
          px-8 py-2
        "
            >
                <div className="flex flex-col items-center gap-4 md:flex-row">
                    <img src={logo} alt="Nisses Korvmoj" className="w-32" />

                    <div className="leading-tight">
                        <p className="font-alfa-slab-one text-s text-brand-primary">
                            PERSONAL
                        </p>
                        <p className="text-s font-semibold tracking-wide">
                            ORDERHANTERING
                        </p>
                    </div>
                </div>

				{showCustomerLink && (
					<Link
						to='/'
						className='inline-flex shrink-0 items-center justify-center rounded-sm border-2 border-border-strong bg-interactive-primary px-4 py-2 text-sm font-bold text-text-primary shadow-[3px_3px_0_var(--color-border-strong)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-border-strong'>
						Visa kundsidan
					</Link>
				)}

				{showUserInfo && (
					<div
						className='
            flex items-center gap-2 
            text-xs 
            self-start md:self-center
            mt-4 md:mt-0
          "
                    >
                        <div className="text-right leading-tight">
                            <p className="text-[12px] uppercase text-text-secondary">
                                Inloggad som
                            </p>
                            <p className="font-semibold text-[12px]">
                                Elin Larsson
                            </p>
                        </div>
                        <span
                            aria-hidden="true"
                            className="h-6 border-l border-border-subtle"
                        />
                        <Button onClick={logout}>Logout</Button>
                    </div>
                )}
            </div>
        </header>
    );
}
