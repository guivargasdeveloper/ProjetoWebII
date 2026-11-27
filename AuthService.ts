// Importar a biblioteca para gerar o token JWT
import jwt from "jsonwebtoken";
// Importar a conexão com banco de dados
import { AppDataSource } from "../data-source";
// Importar a entidade User
import { User } from "../entity/User";

// Classe responsável por gerenciar a autenticação de usuários
export class AuthService {

    // Criar um repositório para manipular a entidade User
    private userRepository = AppDataSource.getRepository(User);

    /**
     * Método para autenticar um usuário com base no email e senha fornecidos.
     * @param email - Email do usuário a ser autenticado.
     * @param password - Senha do usuário a ser autenticado.
     * @returns - Retorna os dados do usuário autenticado e o token JWT.
     * @throws - Lança um erro caso o usuário não seja encontrado ou a senha esteja incorreta.
     */
    async login(
        email: string,
        password: string
    ): Promise<{ id: number; name: string; email: string; token: string }> {

        // Buscar o usuário no banco de dados com base no email fornecido
        const user = await this.userRepository.findOne({ where: { email } });

        // Se o usuário não for encontrado, lançar um erro
        if (!user) {
            throw new Error("Usuário ou senha incorretos");
        }

        // Verificar se a senha fornecida corresponde à senha armazenada no banco de dados
        const isPasswordValid = await user.comparePassword(password);
        if (!isPasswordValid) {
            throw new Error("Usuário ou senha incorretos");
        }

        // Gerar um token de autenticação para o usuário, com validade de 7 dias
        const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET!, {
            expiresIn: "7d",
        });

        // Retornar as informações do usuário autenticado e o token gerado
        return { id: user.id, name: user.name, email: user.email, token };
    }
}