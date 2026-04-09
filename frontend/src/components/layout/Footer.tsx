import { Link } from 'react-router-dom'

export default function Footer() {
    return (
        <footer className="bg-brown text-white mt-16">
            <div className="container mx-auto px-4 py-12 grid md:grid-cols-3 gap-8">
                <div>
                    <h3 className="font-serif text-xl font-bold text-gold mb-3">
                        Pegada Country
                    </h3>
                    <p className="text-white/70 text-sm leading-relaxed">
                        Moda country adulto e infantil de qualidade. Chapéus,
                        bonés, fivelas e roupas direto de Corinto, MG.
                    </p>
                </div>

                <div>
                    <h4 className="font-semibold mb-3 text-gold">
                        Links Rápidos
                    </h4>
                    <ul className="space-y-2 text-sm">
                        <li>
                            <Link
                                to="/produtos"
                                className="text-white/70 hover:text-gold transition-colors"
                            >
                                Produtos
                            </Link>
                        </li>
                        <li>
                            <Link
                                to="/produtos?category=chapeus"
                                className="text-white/70 hover:text-gold transition-colors"
                            >
                                Chapéus
                            </Link>
                        </li>
                        <li>
                            <Link
                                to="/produtos?category=bones"
                                className="text-white/70 hover:text-gold transition-colors"
                            >
                                Bonés
                            </Link>
                        </li>
                        <li>
                            <Link
                                to="/produtos?category=fivelas"
                                className="text-white/70 hover:text-gold transition-colors"
                            >
                                Fivelas
                            </Link>
                        </li>
                        <li>
                            <Link
                                to="/produtos?category=roupas"
                                className="text-white/70 hover:text-gold transition-colors"
                            >
                                Roupas
                            </Link>
                        </li>
                    </ul>
                </div>

                <div>
                    <h4 className="font-semibold mb-3 text-gold">Pagamento</h4>
                    <div className="flex gap-3 flex-wrap">
                        <span className="bg-white/10 px-3 py-1.5 rounded text-xs font-bold">
                            PIX
                        </span>
                        <span className="bg-white/10 px-3 py-1.5 rounded text-xs font-bold">
                            VISA
                        </span>
                        <span className="bg-white/10 px-3 py-1.5 rounded text-xs font-bold">
                            MASTER
                        </span>
                    </div>
                    <p className="text-white/50 text-xs mt-4">
                        Corinto, Minas Gerais
                    </p>
                    <p className="text-white/50 text-xs">@pegada_country_</p>
                </div>
            </div>
            <div className="border-t border-white/10 text-center text-white/40 text-xs py-4">
                © {new Date().getFullYear()} Pegada Country. Todos os direitos
                reservados.
            </div>
        </footer>
    )
}
