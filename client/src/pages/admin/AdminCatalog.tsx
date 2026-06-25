import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Plus, Tag, Layers, Star, Sliders, Edit2, Trash2 } from "lucide-react";
import { toast } from "sonner";

export default function AdminCatalog() {
  const [newCategory, setNewCategory] = useState("");
  const [newBrand, setNewBrand] = useState("");

  const { data: categories, refetch: refetchCats } = trpc.categories.list.useQuery();
  const { data: brands, refetch: refetchBrands } = trpc.brands.list.useQuery();

  const createCategory = trpc.categories.create.useMutation({
    onSuccess: () => { toast.success("Đã thêm danh mục"); setNewCategory(""); refetchCats(); },
    onError: () => toast.error("Lỗi khi thêm danh mục"),
  });
  const createBrand = trpc.brands.create.useMutation({
    onSuccess: () => { toast.success("Đã thêm thương hiệu"); setNewBrand(""); refetchBrands(); },
    onError: () => toast.error("Lỗi khi thêm thương hiệu"),
  });

  return (
    <div className="space-y-4">
      <Tabs defaultValue="categories">
        <TabsList className="bg-white border border-gray-200 rounded-xl p-1">
          <TabsTrigger value="categories" className="rounded-lg text-sm">
            <Layers className="w-3.5 h-3.5 mr-1.5" />Danh mục
          </TabsTrigger>
          <TabsTrigger value="brands" className="rounded-lg text-sm">
            <Star className="w-3.5 h-3.5 mr-1.5" />Thương hiệu
          </TabsTrigger>
          <TabsTrigger value="tags" className="rounded-lg text-sm">
            <Tag className="w-3.5 h-3.5 mr-1.5" />Thẻ
          </TabsTrigger>
          <TabsTrigger value="attributes" className="rounded-lg text-sm">
            <Sliders className="w-3.5 h-3.5 mr-1.5" />Thuộc tính
          </TabsTrigger>
        </TabsList>

        {/* Categories */}
        <TabsContent value="categories">
          <div className="bg-white rounded-2xl p-5 shadow-sm">
            <h3 className="font-semibold text-gray-800 mb-4">Quản lý danh mục sản phẩm</h3>
            <div className="flex gap-2 mb-4">
              <Input
                placeholder="Tên danh mục mới..."
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value)}
                className="rounded-xl border-gray-200"
                onKeyDown={(e) => e.key === "Enter" && newCategory && createCategory.mutate({ name: newCategory, slug: newCategory.toLowerCase().replace(/\s+/g, '-') })}
              />
              <Button
                className="bg-primary text-white rounded-xl px-4"
                onClick={() => newCategory && createCategory.mutate({ name: newCategory, slug: newCategory.toLowerCase().replace(/\s+/g, '-') })}
                disabled={createCategory.isPending}
              >
                <Plus className="w-4 h-4" />
              </Button>
            </div>
            <div className="space-y-2">
              {(categories ?? []).map((cat: any) => (
                <div key={cat.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
                  <div className="flex items-center gap-2">
                    <Layers className="w-4 h-4 text-gray-400" />
                    <span className="text-sm font-medium text-gray-700">{cat.name}</span>
                    <Badge variant="secondary" className="text-xs">{cat.slug}</Badge>
                  </div>
                  <div className="flex gap-1">
                    <button className="p-1.5 text-gray-400 hover:text-primary rounded-lg hover:bg-primary/10 transition-colors">
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button className="p-1.5 text-gray-400 hover:text-red-500 rounded-lg hover:bg-red-50 transition-colors">
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
              {(!categories || categories.length === 0) && (
                <p className="text-center text-sm text-gray-400 py-6">Chưa có danh mục nào</p>
              )}
            </div>
          </div>
        </TabsContent>

        {/* Brands */}
        <TabsContent value="brands">
          <div className="bg-white rounded-2xl p-5 shadow-sm">
            <h3 className="font-semibold text-gray-800 mb-4">Quản lý thương hiệu</h3>
            <div className="flex gap-2 mb-4">
              <Input
                placeholder="Tên thương hiệu mới..."
                value={newBrand}
                onChange={(e) => setNewBrand(e.target.value)}
                className="rounded-xl border-gray-200"
                onKeyDown={(e) => e.key === "Enter" && newBrand && createBrand.mutate({ name: newBrand, slug: newBrand.toLowerCase().replace(/\s+/g, '-') })}
              />
              <Button
                className="bg-primary text-white rounded-xl px-4"
                onClick={() => newBrand && createBrand.mutate({ name: newBrand, slug: newBrand.toLowerCase().replace(/\s+/g, '-') })}
                disabled={createBrand.isPending}
              >
                <Plus className="w-4 h-4" />
              </Button>
            </div>
            <div className="space-y-2">
              {(brands ?? []).map((brand: any) => (
                <div key={brand.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
                  <div className="flex items-center gap-2">
                    <Star className="w-4 h-4 text-yellow-400" />
                    <span className="text-sm font-medium text-gray-700">{brand.name}</span>
                    {brand.country && <Badge variant="outline" className="text-xs">{brand.country}</Badge>}
                  </div>
                  <div className="flex gap-1">
                    <button className="p-1.5 text-gray-400 hover:text-primary rounded-lg hover:bg-primary/10 transition-colors">
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button className="p-1.5 text-gray-400 hover:text-red-500 rounded-lg hover:bg-red-50 transition-colors">
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
              {(!brands || brands.length === 0) && (
                <p className="text-center text-sm text-gray-400 py-6">Chưa có thương hiệu nào</p>
              )}
            </div>
          </div>
        </TabsContent>

        {/* Tags */}
        <TabsContent value="tags">
          <div className="bg-white rounded-2xl p-5 shadow-sm">
            <h3 className="font-semibold text-gray-800 mb-4">Quản lý thẻ sản phẩm</h3>
            <div className="flex gap-2 mb-4">
              <Input placeholder="Tên thẻ mới..." className="rounded-xl border-gray-200" />
              <Button className="bg-primary text-white rounded-xl px-4">
                <Plus className="w-4 h-4" />
              </Button>
            </div>
            <div className="flex flex-wrap gap-2">
              {["Bán chạy", "Mới về", "Flash sale", "Cao cấp", "Nhập khẩu", "Bảo hành 5 năm", "Tiết kiệm điện", "Công nghệ Đức"].map((tag) => (
                <div key={tag} className="flex items-center gap-1.5 bg-gray-100 rounded-full px-3 py-1.5">
                  <Tag className="w-3 h-3 text-gray-500" />
                  <span className="text-sm text-gray-700">{tag}</span>
                  <button className="text-gray-400 hover:text-red-500 transition-colors ml-0.5">×</button>
                </div>
              ))}
            </div>
          </div>
        </TabsContent>

        {/* Attributes */}
        <TabsContent value="attributes">
          <div className="bg-white rounded-2xl p-5 shadow-sm">
            <h3 className="font-semibold text-gray-800 mb-4">Quản lý thuộc tính sản phẩm</h3>
            <div className="space-y-3">
              {[
                { name: "Màu sắc", values: ["Đen", "Trắng", "Bạc", "Vàng đồng"] },
                { name: "Công suất", values: ["1000W", "1500W", "2000W", "3000W"] },
                { name: "Kích thước", values: ["60cm", "70cm", "80cm", "90cm"] },
                { name: "Chất liệu", values: ["Inox 304", "Inox 316", "Kính cường lực", "Nhôm đúc"] },
              ].map((attr) => (
                <div key={attr.name} className="border border-gray-200 rounded-xl p-4">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <Sliders className="w-4 h-4 text-gray-400" />
                      <span className="font-medium text-sm text-gray-700">{attr.name}</span>
                    </div>
                    <button className="p-1.5 text-gray-400 hover:text-primary rounded-lg hover:bg-primary/10 transition-colors">
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {attr.values.map((v) => (
                      <Badge key={v} variant="secondary" className="text-xs">{v}</Badge>
                    ))}
                    <button className="text-xs text-primary hover:underline">+ Thêm</button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
