import Link from "@/lib/components/common/site-link";
import { Suspense } from "react";
import CategoryContents from "./contents";
import LatestPopular from "../latest-popular";
import { IoIosArrowForward } from "react-icons/io";
import Loader from "@/lib/components/common/loader";
import { ADVERTISE_TYPES, LOAD_MORE_TYPES } from "@/lib/config/constant";
import Container from "@/lib/components/common/container";
import LoadMoreContent from "@/lib/components/load-more-content";
import { Category, ContentItem } from "@/lib/types/category.page";
import InnnerInitalContents from "@/lib/components/inner-initial-contents";
import NoContentFound from "@/lib/components/no-content-found";
import Advertisement from "@/lib/components/common/advertisement";
import { orderSubsections } from "@/lib/components/layout/header/menu-order";

// Define the props type
interface Props {
  category: Category;
  activeSectionPath?: string;
  sectionLinks?: Pick<NonNullable<Category["subcategories"]>[number], "name" | "full_url" | "alias">[];
}

const CategoryIndex = ({ category, sectionLinks = category.subcategories, activeSectionPath }: Props) => {
  const activeSection = sectionLinks?.find((section) => section.full_url === activeSectionPath);

  // Retrieve IDs of position contents to exclude them from LoadMoreContent
  const positionContents = category?.position_contents || [];
  const positionContentsIds: number[] = positionContents.map((item) => item.id); // Retrieve IDs of position contents. Array

  return (
    <div className="">
      <Container>
        <div className="my-6">
          <div className="flex items-center gap-2">
            <Link
              href={activeSection ? "/national" : category.full_url}
              className="text-2xl border-l-4 border-red-500 text-red-500 font-bold flex gap-2 items-center"
            >
              {/* Previously the heading always displayed the current category. */}
              <span className="pl-4">{activeSection ? "জাতীয়" : category?.name}</span>
              <IoIosArrowForward />
            </Link>
            {activeSection && (
              <span className="text-xl font-bold text-red-600">{category?.name}</span>
            )}
          </div>
          <div className="border-b pb-2 mt-2 mb-0 pl-[22px] overflow-x-auto">
            {category &&
              sectionLinks &&
              sectionLinks.length > 0 && (
                <ul className="flex gap-4 whitespace-nowrap">
                  {/* Previously mapped category.subcategories in API order. */}
                  {orderSubsections(category.full_url, sectionLinks, (subCat) => subCat?.alias).map((subCat, index) => (
                    <li
                      key={index}
                      className="pr-4 border-r shrink-0 last:border-r-0"
                    >
                      <Link
                        href={subCat.full_url}
                        aria-current={subCat === activeSection ? "page" : undefined}
                        className={`font-semibold hover:text-blue-700 ${subCat === activeSection ? "text-blue-700" : "text-gray-700"}`}
                      >
                        {subCat?.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
          </div>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-[auto_360px] gap-4">
          <div className="col-span-1 lg:col-auto">
            {category?.position_contents &&
              category?.position_contents.length > 0 ? (
              <>
                {/* Lead, SubLead, and 3 contents. Lead below */}
                <InnnerInitalContents contents={category.position_contents} />

                {/* Advertisement */}
                <div className="flex justify-center mb-4">
                  <Advertisement width={728} height={90} />
                </div>

                {/* LoadMoreContent component */}
                <Suspense fallback={<Loader />}>
                  <CategoryContents
                    categoryID={category.id}
                    excludeIDs={positionContentsIds}
                  />
                </Suspense>
              </>
            ) : (
              <NoContentFound />
            )}
          </div>

          <div className="col-span-1 lg:col-auto">
            <div className="flex justify-center">
              <Advertisement
                width={300}
                height={300}
                imgSrc={ADVERTISE_TYPES.CATEGORY_TOP_RIGHT}
              />
            </div>

            {/* Latest - Popular */}
            <div className="my-4">
              <LatestPopular />
            </div>
          </div>
        </div>
      </Container>
    </div>
  );
};

export default CategoryIndex;
