import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { getCategoryStats } from '@/api/bookApi';

export default function CategoryGrid() {
    const navigate = useNavigate();
    const { data: stats, isLoading } = useQuery({
        queryKey: ['home', 'category-stats'],
        queryFn: getCategoryStats
    });

    const displayCategories = React.useMemo(() => {
        if (!stats) return [];
        // Lấy 5 category đầu tiên (đã được backend sort theo số lượng sách)
        const top5 = stats.slice(0, 5).map(cat => ({
            id: cat.categoryId,
            name: cat.categoryName,
            count: `${cat.bookCount} books`,
            icon: cat.icon || 'auto_stories'
        }));
        
        // Luôn luôn thêm ô Browse All
        top5.push({
            id: 'all',
            name: 'Browse All',
            count: 'All genres',
            icon: 'grid_view'
        });
        
        return top5;
    }, [stats]);

    const handleCategoryClick = (categoryId) => {
        if (categoryId === 'all') {
            navigate('/book');
        } else {
            navigate(`/book?category=${categoryId}`);
        }
    };

    return (
        <section className="space-y-6">
            <h2 className="text-2xl md:text-3xl font-bold font-serif text-foreground">Academic Domains</h2>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {isLoading ? (
                    // Skeleton loading
                    Array.from({ length: 6 }).map((_, idx) => (
                        <div key={idx} className="glass-card p-4 md:p-6 rounded-[2rem] flex items-center gap-3 md:gap-4 border border-border animate-pulse">
                            <div className="w-10 h-10 shrink-0 rounded-full bg-muted" />
                            <div className="overflow-hidden space-y-2 flex-1">
                                <div className="h-4 bg-muted rounded w-3/4" />
                                <div className="h-3 bg-muted rounded w-1/2" />
                            </div>
                        </div>
                    ))
                ) : (
                    displayCategories.map((category, idx) => (
                        <div 
                            key={idx} 
                            onClick={() => handleCategoryClick(category.id)}
                            className="glass-card p-4 md:p-6 rounded-[2rem] group hover:bg-primary hover:text-primary-foreground transition-all cursor-pointer flex items-center gap-3 md:gap-4 border border-border"
                        >
                            <div className="w-10 h-10 shrink-0 rounded-full bg-primary/10 group-hover:bg-white/20 flex items-center justify-center transition-colors">
                                <span className="material-symbols-outlined text-[24px] text-primary group-hover:text-primary-foreground">
                                    {category.icon}
                                </span>
                            </div>
                            <div className="overflow-hidden">
                                <h5 className="text-sm font-semibold truncate text-foreground group-hover:text-primary-foreground transition-colors">
                                    {category.name}
                                </h5>
                                <p className="text-xs opacity-70 text-muted-foreground group-hover:text-primary-foreground/70 transition-colors">
                                    {category.count}
                                </p>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </section>
    );
}
