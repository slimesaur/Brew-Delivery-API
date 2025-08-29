import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const orders = await prisma.order.findMany({
    where: {
      discount: { gt: 0 },
    },
    orderBy: {
      created_at: 'desc',
    },
  });

  const parsed = orders.filter((order) => {
    if (!order.meta) return false;

    const { type, benefits } = order.meta as Record<string, any>;

    if (!(benefits && benefits.length)) return false;

    const groceryType = new Set<string>();
    const foodType = new Set<string>();

    if (type === 'GROCERY') {
      (benefits as Array<any>)
        .map((b) => {
          return b.sponsorships.map((s) =>
            s.amount?.value ? s.liability : 'err',
          );
        })
        .flat()
        .forEach((value) => {
          groceryType.add(value);
        });
    } else {
      (benefits as Array<any>)
        .map((b) => {
          return b.sponsorshipValues.map((s) => (s.value ? s.name : 'err'));
        })
        .flat()
        .forEach((value) => {
          foodType.add(value);
        });
    }

    // considerar desconto apenas de for do PARTNER ou MERCHANT
    return groceryType.has('PARTNER') || foodType.has('MERCHANT');
  });

  const grocery = parsed.find((order) => order?.display_id?.startsWith('FOOD'));
  const food = parsed.find((order) => !order?.display_id?.startsWith('FOOD'));

  console.log(JSON.stringify(grocery));
  console.log(JSON.stringify(food));
}

// Execute main function
main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async () => {
    // console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
