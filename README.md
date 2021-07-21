<div align="center">
	<div><img src="https://static.teamrubellite.org/librebird_light_banner.png" width="450" height="130" alt="Librebird"></div>
	<h1>Backend</h1>
	<p align="center">A modern and advanced open-source solution for managing and administrating an on-premise email server.</p>
			<a href="https://gitlab.com/rubellite/librebird/backend/-/pipelines"><img src="https://gitlab.com/rubellite/librebird/backend/badges/master/pipeline.svg" alt="Pipeline Badge"/></a>
			<a href="https://depfu.com/gitlab/rubellite%252Flibrebird/backend?project_id=28177"><img src="https://badges.depfu.com/badges/ad18aad91d94475aa46271bb2456f807/count.svg" alt="Depfu Badge"/></a>
			<a href="https://discord.gg/nHf2hEZ8FV"><img src="https://img.shields.io/discord/749687505514921996" alt="Discord"/></a>
			<a href="https://twitter.com/TeamRubellite"><img src="https://img.shields.io/twitter/follow/TeamRubellite.svg?style=social&label=Follow"></a>
	</p>
</div>

# Introduction

Librebird is an open-source application built for efficiently and reliably managing and administrating email communication servers and systems.

Under the hood, it uses [NestJS](https://nestjs.com) and [TypeScript](https://www.typescriptlang.org) at its core, along with other popular third-party libraries like [Bull](https://github.com/OptimalBits/bull) and [Redis](https://github.com/redis/redis) for queueing, [Prisma](https://github.com/prisma/prisma) with [PostgreSQL](https://github.com/postgres/postgres) for persistently storing data and information, and [Eris](https://github.com/abalabahaha/eris) for communicating with [Discord](https://discord.com).

# Philosophy

After having personally experienced it ourselves, we believe that finding a reliable email hosting solution alone was quite difficult. Other email server management software like [Mailcow](https://github.com/mailcow/mailcow-dockerized) and [PostfixAdmin](https://github.com/postfixadmin/postfixadmin) have been on the rise but there hasn't been a holistic solution that aims on fixing the following issues:
- **Productivity;**
We weren't able to accomplish much with the software. It was focused too much on one feature or problem.
- **Scalability;**
Scaling vertically or horizontally (where applicable) was going to be problematic.
- **Accessibility;**
Integrating the product with my own systems or applications was difficult and troublesome.
- **Maintainability;**
Migrating to a new host, or even general maintenance was a hassle and a task by itself.
- **Security;**
The application was vulnerable to security threats, such as SQL injection, or followed bad security practices.

Librebird aims to resolve all of the aforementioned issues by developing a scalable and secure architecture out of the box that allows for effortless installation, maintenance, migration, and usage.

# Support

You can email <incoming+rubellite-librebird-server-25845278-issue-@incoming.gitlab.com> to create a new service desk ticket. You can request technical support, advice, and assistance using our service desk, or you can reach out to the Core Team. For general questions and inquiries, you may join our [Discord](https://discord.gg/nHf2hEZ8FV).

# Licensing

This project is maintained by [Team Rubellite](https://gitlab.com/rubellite). This project is licensed under the terms of the [GNU Affero General Public License 3.0](https://www.gnu.org/licenses/agpl-3.0.html). You are bound to this licence when using this project. You may be subject to legal repercussions for failing to follow the terms of the licence.
