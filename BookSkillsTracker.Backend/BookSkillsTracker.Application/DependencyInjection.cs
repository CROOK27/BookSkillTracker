// BookSkillsTracker.Application/DependencyInjection.cs
using System.Reflection;
using FluentValidation;
using MediatR;
using Microsoft.Extensions.DependencyInjection;
using BookSkillsTracker.Application.Common.Behaviors;

namespace BookSkillsTracker.Application
{
    public static class DependencyInjection
    {
        public static IServiceCollection AddApplication(
            this IServiceCollection services)
        {
            // Регистрация MediatR
            services.AddMediatR(cfg =>
            {
                cfg.RegisterServicesFromAssembly(Assembly.GetExecutingAssembly());
            });

            // Регистрация валидаторов FluentValidation
            services.AddValidatorsFromAssembly(Assembly.GetExecutingAssembly());

            // Регистрация пайплайн бихейвиоров (обработчики pipeline)
            services.AddTransient(typeof(IPipelineBehavior<,>),
                typeof(ValidationBehavior<,>));
            services.AddTransient(typeof(IPipelineBehavior<,>),
                typeof(LoggingBehavior<,>));

            // AutoMapper НЕ нужен - удалите эту строку если она есть
            // services.AddAutoMapper(Assembly.GetExecutingAssembly());

            return services;
        }
    }
}