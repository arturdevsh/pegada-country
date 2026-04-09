import { PrismaClient, Role } from '@prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Admin user
  const adminPassword = await bcrypt.hash('Admin@123456', 12);
  const admin = await prisma.user.upsert({
    where: { email: 'admin@pegadacountry.com.br' },
    update: {},
    create: {
      name: 'Administrador',
      email: 'admin@pegadacountry.com.br',
      passwordHash: adminPassword,
      role: Role.ADMIN,
      phone: '38999999999',
    },
  });
  console.log('✅ Admin user created:', admin.email);

  // Categories
  const categories = await Promise.all([
    prisma.category.upsert({
      where: { slug: 'chapeus' },
      update: {},
      create: {
        name: 'Chapéus',
        slug: 'chapeus',
        imageUrl: 'https://res.cloudinary.com/demo/image/upload/sample.jpg',
      },
    }),
    prisma.category.upsert({
      where: { slug: 'bones' },
      update: {},
      create: {
        name: 'Bonés',
        slug: 'bones',
        imageUrl: 'https://res.cloudinary.com/demo/image/upload/sample.jpg',
      },
    }),
    prisma.category.upsert({
      where: { slug: 'fivelas' },
      update: {},
      create: {
        name: 'Fivelas',
        slug: 'fivelas',
        imageUrl: 'https://res.cloudinary.com/demo/image/upload/sample.jpg',
      },
    }),
    prisma.category.upsert({
      where: { slug: 'roupas' },
      update: {},
      create: {
        name: 'Roupas',
        slug: 'roupas',
        imageUrl: 'https://res.cloudinary.com/demo/image/upload/sample.jpg',
      },
    }),
  ]);
  console.log(`✅ ${categories.length} categories created`);

  // Products
  const product1 = await prisma.product.upsert({
    where: { slug: 'chapeu-country-palha-premium' },
    update: {},
    create: {
      name: 'Chapéu Country Palha Premium',
      slug: 'chapeu-country-palha-premium',
      description:
        'Chapéu de palha premium com acabamento em couro legítimo. Perfeito para rodeios e festas country. Aba larga para proteção solar.',
      price: 189.9,
      stock: 50,
      active: true,
      categoryId: categories[0].id,
      images: {
        create: [
          {
            url: 'https://res.cloudinary.com/demo/image/upload/sample.jpg',
            alt: 'Chapéu Country Palha Premium - Vista frontal',
            order: 0,
          },
        ],
      },
      variants: {
        create: [
          { size: 'P', color: 'Palha', stock: 10 },
          { size: 'M', color: 'Palha', stock: 20 },
          { size: 'G', color: 'Palha', stock: 15 },
          { size: 'GG', color: 'Palha', stock: 5 },
        ],
      },
    },
  });

  const product2 = await prisma.product.upsert({
    where: { slug: 'bone-country-bordado' },
    update: {},
    create: {
      name: 'Boné Country Bordado',
      slug: 'bone-country-bordado',
      description:
        'Boné trucker com bordado country artesanal. Ajuste traseiro snapback. Ideal para o dia a dia.',
      price: 89.9,
      stock: 80,
      active: true,
      categoryId: categories[1].id,
      images: {
        create: [
          {
            url: 'https://res.cloudinary.com/demo/image/upload/sample.jpg',
            alt: 'Boné Country Bordado',
            order: 0,
          },
        ],
      },
      variants: {
        create: [
          { size: 'Único', color: 'Preto', stock: 30 },
          { size: 'Único', color: 'Marrom', stock: 30 },
          { size: 'Único', color: 'Bege', stock: 20 },
        ],
      },
    },
  });

  const product3 = await prisma.product.upsert({
    where: { slug: 'fivela-country-dourada' },
    update: {},
    create: {
      name: 'Fivela Country Dourada',
      slug: 'fivela-country-dourada',
      description:
        'Fivela country dourada com detalhes em alto relevo. Material: zamak banhado a ouro. Compatível com cintos de até 4cm.',
      price: 149.9,
      stock: 30,
      active: true,
      categoryId: categories[2].id,
      images: {
        create: [
          {
            url: 'https://res.cloudinary.com/demo/image/upload/sample.jpg',
            alt: 'Fivela Country Dourada',
            order: 0,
          },
        ],
      },
      variants: {
        create: [{ size: 'Único', color: 'Dourado', stock: 30 }],
      },
    },
  });

  const product4 = await prisma.product.upsert({
    where: { slug: 'camisa-xadrez-country' },
    update: {},
    create: {
      name: 'Camisa Xadrez Country',
      slug: 'camisa-xadrez-country',
      description:
        'Camisa xadrez estilo country com botões de pressão. 100% algodão. Corte reto. Perfeita para festas e rodeios.',
      price: 129.9,
      stock: 60,
      active: true,
      categoryId: categories[3].id,
      images: {
        create: [
          {
            url: 'https://res.cloudinary.com/demo/image/upload/sample.jpg',
            alt: 'Camisa Xadrez Country',
            order: 0,
          },
        ],
      },
      variants: {
        create: [
          { size: 'P', color: 'Vermelho/Preto', stock: 10 },
          { size: 'M', color: 'Vermelho/Preto', stock: 15 },
          { size: 'G', color: 'Vermelho/Preto', stock: 15 },
          { size: 'GG', color: 'Vermelho/Preto', stock: 10 },
          { size: 'P', color: 'Azul/Branco', stock: 5 },
          { size: 'M', color: 'Azul/Branco', stock: 5 },
        ],
      },
    },
  });

  console.log(`✅ Products created: ${product1.name}, ${product2.name}, ${product3.name}, ${product4.name}`);
  console.log('🎉 Seed completed!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
