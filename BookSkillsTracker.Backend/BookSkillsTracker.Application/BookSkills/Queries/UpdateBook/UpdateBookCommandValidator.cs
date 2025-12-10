// BookSkillsTracker.Application/Books/Commands/UpdateBook/UpdateBookCommandValidator.cs
using FluentValidation;

namespace BookSkillsTracker.Application.Books.Commands.UpdateBook
{
    public class UpdateBookCommandValidator : AbstractValidator<UpdateBookCommand>
    {
        public UpdateBookCommandValidator()
        {
            RuleFor(v => v.Id)
                .NotEmpty().WithMessage("Id книги обязательно")
                .NotEqual(Guid.Empty).WithMessage("Id книги не может быть пустым");

            RuleFor(v => v.Title)
                .NotEmpty().WithMessage("Название книги обязательно")
                .MaximumLength(200).WithMessage("Название не должно превышать 200 символов");

            RuleFor(v => v.Author)
                .MaximumLength(100).WithMessage("Имя автора не должно превышать 100 символов");

            RuleFor(v => v.Description)
                .MaximumLength(1000).WithMessage("Описание не должно превышать 1000 символов");

            RuleFor(v => v.CoverImageUrl)
                .MaximumLength(500).WithMessage("URL обложки не должен превышать 500 символов")
                .Must(uri => Uri.TryCreate(uri, UriKind.Absolute, out _))
                .When(x => !string.IsNullOrEmpty(x.CoverImageUrl))
                .WithMessage("Некорректный URL обложки");

            RuleFor(v => v.BookLink)
                .MaximumLength(500).WithMessage("Ссылка на книгу не должна превышать 500 символов")
                .Must(uri => Uri.TryCreate(uri, UriKind.Absolute, out _))
                .When(x => !string.IsNullOrEmpty(x.BookLink))
                .WithMessage("Некорректная ссылка на книгу");
        }
    }
}