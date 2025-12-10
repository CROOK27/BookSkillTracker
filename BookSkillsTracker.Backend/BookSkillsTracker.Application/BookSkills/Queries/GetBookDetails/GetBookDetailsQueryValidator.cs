using FluentValidation;
using System;

namespace BookSkillsTracker.Application.Books.Queries.GetBookDetails
{
    public class GetBookDetailsQueryValidator : AbstractValidator<GetBookDetailsQuery>
    {
        public GetBookDetailsQueryValidator()
        {
            RuleFor(book => book.Id)
                .NotEmpty().WithMessage("Id книги обязательно")
                .NotEqual(Guid.Empty).WithMessage("Id книги не может быть пустым");

            // Для nullable Guid - используем NotEqual(Guid.Empty) вместо GreaterThan
            RuleFor(book => book.UserId)
                .NotEqual(Guid.Empty).WithMessage("Id пользователя не может быть пустым")
                .When(book => book.UserId.HasValue);
        }
    }
}