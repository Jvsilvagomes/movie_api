import 'dotenv/config';
import pkg from '@prisma/client';
const { PrismaClient } = pkg;
import { PrismaPg } from '@prisma/adapter-pg';
import pg from 'pg';

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function main() {
    console.log('🌱 Iniciando seed...');

    await prisma.movie.createMany({
        data: [
            {
                title: 'A Origem',
                description: 'Um ladrão especializado em roubar segredos através dos sonhos.',
                duration: 148,
                genre: 'Ficção Científica',
                rating: 8.8,
                avialable: true,
            },
            {
                title: 'O Poderoso Chefão',
                description: 'A história da família mafiosa Corleone.',
                duration: 175,
                genre: 'Drama',
                rating: 9.2,
                avialable: true,
            },
            {
                title: 'Interestelar',
                description: 'Exploradores viajam através de um buraco de minhoca no espaço.',
                duration: 169,
                genre: 'Ficção Científica',
                rating: 8.6,
                avialable: true,
            },
            {
                title: 'Clube da Luta',
                description: 'Um homem entediado forma um clube secreto de lutas.',
                duration: 139,
                genre: 'Drama',
                rating: 8.8,
                avialable: true,
            },
            {
                title: 'Parasita',
                description: 'Uma família pobre se infiltra na vida de uma família rica.',
                duration: 132,
                genre: 'Suspense',
                rating: 8.6,
                avialable: true,
            },
            {
                title: 'Matrix',
                description: 'Um hacker descobre a verdade sobre sua realidade.',
                duration: 136,
                genre: 'Ação',
                rating: 8.7,
                avialable: true,
            },
            {
                title: 'O Senhor dos Anéis: A Sociedade do Anel',
                description: 'Um hobbit parte em uma jornada para destruir um anel poderoso.',
                duration: 178,
                genre: 'Fantasia',
                rating: 8.8,
                avialable: true,
            },
            {
                title: 'Coringa',
                description: 'A origem sombria de um dos vilões mais icônicos.',
                duration: 122,
                genre: 'Drama',
                rating: 8.5,
                avialable: true,
            },
            {
                title: 'Vingadores: Ultimato',
                description: 'Os heróis restantes tentam reverter o caos causado por Thanos.',
                duration: 181,
                genre: 'Ação',
                rating: 8.4,
                avialable: true,
            },
            {
                title: 'Whiplash',
                description: 'Um jovem baterista enfrenta um professor extremamente exigente.',
                duration: 107,
                genre: 'Drama',
                rating: 8.5,
                avialable: true,
            },
        ],
    });

    console.log('✅ Seed concluído!');
}

main()
    .catch((e) => {
        console.error('❌ Erro no seed:', e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
