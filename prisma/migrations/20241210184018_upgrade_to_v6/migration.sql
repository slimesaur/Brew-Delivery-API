-- AlterTable
ALTER TABLE "_CategoryToCoupon" ADD CONSTRAINT "_CategoryToCoupon_AB_pkey" PRIMARY KEY ("A", "B");

-- DropIndex
DROP INDEX "_CategoryToCoupon_AB_unique";

-- AlterTable
ALTER TABLE "_CouponToOrder" ADD CONSTRAINT "_CouponToOrder_AB_pkey" PRIMARY KEY ("A", "B");

-- DropIndex
DROP INDEX "_CouponToOrder_AB_unique";

-- AlterTable
ALTER TABLE "_CouponToProductTemplate" ADD CONSTRAINT "_CouponToProductTemplate_AB_pkey" PRIMARY KEY ("A", "B");

-- DropIndex
DROP INDEX "_CouponToProductTemplate_AB_unique";

-- AlterTable
ALTER TABLE "_CouponToUser" ADD CONSTRAINT "_CouponToUser_AB_pkey" PRIMARY KEY ("A", "B");

-- DropIndex
DROP INDEX "_CouponToUser_AB_unique";
