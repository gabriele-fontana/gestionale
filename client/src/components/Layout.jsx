import { NavLink, Outlet } from 'react-router-dom';

export default function Layout() {
    return (
        <div className="app-shell">
            <main className="page">
                <Outlet />
            </main>

            <nav className="bottom-nav">
                <NavLink to="/" end>
                    <span className="icon" aria-hidden="true">
                        <svg viewBox="0 0 24 24">
                            <path d="m3 10 9-7 9 7" />
                            <path d="M5 9v11h14V9M9 20v-6h6v6" />
                        </svg>
                    </span>
                    Home
                </NavLink>
                <NavLink to="/expenses">
                    <span className="icon" aria-hidden="true">
                        <svg viewBox="0 0 24 24">
                            <rect x="3" y="5" width="18" height="14" rx="2" />
                            <path d="M16 12h2M7 9h4M7 15h3" />
                        </svg>
                    </span>
                    Spese
                </NavLink>
                <NavLink to="/shopping">
                    <span className="icon" aria-hidden="true">
                        <svg viewBox="0 0 24 24">
                            <path d="M3 4h2l2.2 11.2a2 2 0 0 0 2 1.6h8.5a2 2 0 0 0 2-1.6L21 8H6" />
                            <circle cx="10" cy="20" r="1" />
                            <circle cx="18" cy="20" r="1" />
                        </svg>
                    </span>
                    Lista
                </NavLink>
                <NavLink to="/users">
                    <span className="icon" aria-hidden="true">
                        <svg viewBox="0 0 24 24">
                            <path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                            <circle cx="10" cy="7" r="4" />
                            <path d="M20 21v-2a4 4 0 0 0-3-3.9M16 3.2a4 4 0 0 1 0 7.6" />
                        </svg>
                    </span>
                    Coinquilini
                </NavLink>
                <NavLink to="/profile">
                    <span className="icon" aria-hidden="true">
                        <svg viewBox="0 0 24 24">
                            <circle cx="12" cy="8" r="4" />
                            <path d="M4 21a8 8 0 0 1 16 0" />
                        </svg>
                    </span>
                    Profilo
                </NavLink>
            </nav>
        </div>
    );
}