using BookSkillsTracker.Domain;
using BookSkillsTracker.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace BookSkillsTracker.Infrastructure.Data.EntityConfigurations
{
    public class BookConfiguration : IEntityTypeConfiguration<Book>
    {
        public void Configure(EntityTypeBuilder<Book> builder)
        {
            builder.HasKey(b => b.Id);
            builder.Property(b => b.Title).IsRequired().HasMaxLength(200);
            builder.Property(b => b.Author).IsRequired().HasMaxLength(200);
            builder.Property(b => b.Description).HasMaxLength(2000);
            builder.Property(b => b.CoverImageUrl).HasMaxLength(500);
            builder.Property(b => b.BookLink).HasMaxLength(500);

            builder.HasMany(b => b.BookSkills)
                .WithOne(bs => bs.Book)
                .HasForeignKey(bs => bs.BookId);

            builder.HasMany(b => b.UserBooks)
                .WithOne(ub => ub.Book)
                .HasForeignKey(ub => ub.BookId);
        }
    }
}